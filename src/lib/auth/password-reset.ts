import { createHash } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { PasswordSchema } from '@/lib/validations/auth'
import { findCanonicalAccount, isAccountToken, withCanonicalAccount } from './account-record'

export function hashResetToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex')
}

async function eligibleReset(rawToken: unknown) {
  if (!isAccountToken(rawToken)) return null
  const [reset] = await prisma.$queryRaw<{ userId: string; email: string }[]>`
    SELECT user_id AS "userId", issued_email AS email FROM password_reset_tokens
    WHERE token_hash = ${hashResetToken(rawToken)} AND issued_email IS NOT NULL
      AND used_at IS NULL AND expires_at > clock_timestamp() AT TIME ZONE 'UTC'
  `
  if (!reset) return null
  const account = await findCanonicalAccount(reset.email)
  return account?.id === reset.userId ? reset : null
}

export async function verifyPasswordResetToken(rawToken: unknown): Promise<boolean> {
  try {
    return Boolean(await eligibleReset(rawToken))
  } catch {
    console.warn('[account-reset] eligibility_failed')
    return false
  }
}

export async function resetPasswordWithToken(rawToken: unknown, newPassword: unknown) {
  const password = PasswordSchema.safeParse(newPassword)
  if (!password.success) return { success: false, code: 'invalid_password' } as const

  try {
    const reset = await eligibleReset(rawToken)
    if (!reset || !isAccountToken(rawToken))
      return { success: false, code: 'invalid_link' } as const
    const passwordHash = await bcrypt.hash(password.data, 12)

    const committed = await withCanonicalAccount(reset.email, async (db, account) => {
      if (account.id !== reset.userId) return false
      const [claim] = await db.$queryRaw<{ usedAt: Date }[]>`
        WITH claim_time AS MATERIALIZED (SELECT clock_timestamp() AT TIME ZONE 'UTC' AS now)
        UPDATE password_reset_tokens SET used_at = claim_time.now FROM claim_time
        WHERE token_hash = ${hashResetToken(rawToken)}
          AND user_id = ${account.id} AND issued_email = ${account.email}
          AND used_at IS NULL AND expires_at > claim_time.now
        RETURNING used_at AS "usedAt"
      `
      if (!claim) return false
      await db.user.update({
        where: { id: account.id },
        data: { passwordHash, authVersion: { increment: 1 } },
      })
      await db.passwordResetToken.updateMany({
        where: { userId: account.id, usedAt: null },
        data: { usedAt: claim.usedAt },
      })
      return true
    })
    return committed
      ? ({ success: true } as const)
      : ({ success: false, code: 'invalid_link' } as const)
  } catch {
    console.warn('[account-reset] update_failed')
    return { success: false, code: 'unavailable' } as const
  }
}

import { createHash } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import {
  AccountEmailSchema,
  findCanonicalAccount,
  isAccountToken,
  withCanonicalAccount,
} from './account-record'

export const APP_VERIFICATION_PREFIX = 'bosla-email-v1:'

export function hashVerificationToken(userId: string, rawToken: string) {
  const digest = createHash('sha256')
    .update(JSON.stringify([APP_VERIFICATION_PREFIX, userId, rawToken]))
    .digest('hex')
  return APP_VERIFICATION_PREFIX + digest
}

export async function canVerifyEmail(email: unknown, token: unknown): Promise<boolean> {
  const parsed = AccountEmailSchema.safeParse(email)
  if (!parsed.success || !isAccountToken(token)) return false
  try {
    const account = await findCanonicalAccount(parsed.data)
    if (!account || account.emailVerified) return false
    const [available] = await prisma.$queryRaw<{ eligible: boolean }[]>`
      SELECT EXISTS (
        SELECT 1 FROM verification_tokens WHERE identifier = ${account.email}
          AND token = ${hashVerificationToken(account.id, token)}
          AND expires > clock_timestamp() AT TIME ZONE 'UTC'
      ) AS eligible
    `
    return available.eligible
  } catch {
    console.warn('[account-verification] eligibility_failed')
    return false
  }
}

export async function verifyEmailToken(
  email: unknown,
  token: unknown,
): Promise<{ success: boolean }> {
  const parsed = AccountEmailSchema.safeParse(email)
  if (!parsed.success || !isAccountToken(token)) return { success: false }

  try {
    const verified = await withCanonicalAccount(parsed.data, async (db, account) => {
      if (account.emailVerified) return false
      const [claim] = await db.$queryRaw<{ now: Date }[]>`
        WITH claim_time AS MATERIALIZED (SELECT clock_timestamp() AT TIME ZONE 'UTC' AS now)
        DELETE FROM verification_tokens USING claim_time
        WHERE identifier = ${account.email} AND token = ${hashVerificationToken(account.id, token)}
          AND expires > claim_time.now
        RETURNING claim_time.now
      `
      if (!claim) return false
      await db.user.update({ where: { id: account.id }, data: { emailVerified: claim.now } })
      await db.verificationToken.deleteMany({
        where: { identifier: account.email, token: { startsWith: APP_VERIFICATION_PREFIX } },
      })
      return true
    })
    return { success: verified === true }
  } catch {
    console.warn('[account-verification] update_failed')
    return { success: false }
  }
}

import { randomBytes } from 'node:crypto'
import { headers } from 'next/headers'
import { after } from 'next/server'
import {
  getEmailSender,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '@/lib/email/send-email'
import { AccountEmailSchema, withCanonicalAccount } from './account-record'
import { admissionKey, MINUTE, reserveAdmission, trustedSource } from './admission'
import { hashVerificationToken } from './email-verification'
import { hashResetToken } from './password-reset'

type Purpose = 'reset' | 'verify'

export function accountEmailOrigin(env = process.env): string | null {
  const configured = env.ACCOUNT_EMAIL_ORIGIN?.trim()
  if (!configured || !/^https?:\/\/[^/?#\\\s]+\/?$/.test(configured)) return null
  try {
    const url = new URL(configured)
    if (configured.includes('@') || url.pathname !== '/') return null
    if (url.protocol === 'https:') return url.origin
    const loopback = ['localhost', '127.0.0.1', '[::1]']
    return env.NODE_ENV !== 'production' && loopback.includes(url.hostname) ? url.origin : null
  } catch {
    return null
  }
}

async function issueAccountMail(purpose: Purpose, email: string, lang: 'ar' | 'en') {
  const origin = accountEmailOrigin()
  const sender = getEmailSender()
  if (!origin || !sender) {
    console.warn(`[account-mail] ${purpose} configuration_unavailable`)
    return
  }

  try {
    const rawToken = randomBytes(32).toString('hex')
    const recipient = await withCanonicalAccount(email, async (db, account) => {
      if (purpose === 'verify') {
        if (account.emailVerified) return null
        await db.$executeRaw`
          INSERT INTO verification_tokens (identifier, token, expires)
          VALUES (${account.email}, ${hashVerificationToken(account.id, rawToken)},
                  (clock_timestamp() AT TIME ZONE 'UTC') + interval '24 hours')
        `
      } else {
        const [{ now }] = await db.$queryRaw<{ now: Date }[]>`
          SELECT clock_timestamp() AT TIME ZONE 'UTC' AS now
        `
        await db.passwordResetToken.create({
          data: {
            userId: account.id,
            issuedEmail: account.email,
            tokenHash: hashResetToken(rawToken),
            expiresAt: new Date(now.getTime() + 60 * MINUTE),
          },
        })
      }
      return account.email
    })
    if (!recipient) return

    const path = purpose === 'verify' ? 'verify-email' : 'reset-password'
    const url = new URL(`/${lang}/${path}`, origin)
    url.searchParams.set('token', rawToken)
    if (purpose === 'verify') url.searchParams.set('email', recipient)
    const outcome =
      purpose === 'verify'
        ? await sendVerificationEmail({ to: recipient, verifyUrl: url.href, lang }, sender)
        : await sendPasswordResetEmail({ to: recipient, resetUrl: url.href, lang }, sender)
    if (outcome !== 'sent') console.warn(`[account-mail] ${purpose} ${outcome}`)
  } catch {
    console.warn(`[account-mail] ${purpose} issuance_failed`)
  }
}

export async function requestAccountMail(purpose: Purpose, input: unknown, locale: unknown) {
  const email = AccountEmailSchema.safeParse(input)
  if (!email.success) return { success: false }

  try {
    const source = trustedSource(await headers())
    const reservation = await reserveAdmission([
      {
        key: admissionKey(`mail:${purpose}:address`, email.data),
        limit: 3,
        windowMs: (purpose === 'reset' ? 60 : 30) * MINUTE,
      },
      { key: admissionKey('mail:source', source), limit: 30, windowMs: 60 * MINUTE },
    ])
    if (reservation) {
      const lang = locale === 'ar' ? 'ar' : 'en'
      after(() => issueAccountMail(purpose, email.data, lang))
    }
  } catch {
    console.warn(`[account-mail] ${purpose} scheduling_failed`)
  }
  return { success: true }
}

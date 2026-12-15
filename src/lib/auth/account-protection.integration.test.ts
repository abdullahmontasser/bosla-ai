import { randomBytes, randomUUID } from 'node:crypto'
import { beforeEach, afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { encode } from 'next-auth/jwt'
import { prisma } from '@/lib/prisma'
import {
  requestPasswordResetAction,
  resetPasswordAction,
} from '@/app/actions/password-reset-actions'
import {
  resendVerificationAction,
  verifyEmailAction,
} from '@/app/actions/email-verification-actions'
import { canVerifyEmail, hashVerificationToken } from './email-verification'
import { hashResetToken, verifyPasswordResetToken } from './password-reset'
import { admissionKey, clearAdmission, MINUTE, reserveAdmission, trustedSource } from './admission'
import { versionedSessionConfig } from './session-version'

const { callbacks, integrationUrl } = vi.hoisted(() => {
  const integrationUrl = process.env.BOSLA_TEST_DATABASE_URL
  if (integrationUrl) process.env.DATABASE_URL = integrationUrl
  return { callbacks: [] as (() => Promise<void>)[], integrationUrl }
})
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (callback: () => Promise<void>) => callbacks.push(callback),
}))
vi.mock('next/headers', () => ({
  headers: async () =>
    new Headers({
      host: 'ignored.example.test',
      'x-forwarded-host': 'ignored-proxy.example.test',
      'x-bosla-client-ip': '192.0.2.4',
    }),
}))

const secret = 'fixture-account-secret'
const prefix = 'fixture-' + randomUUID()
const userIds: string[] = []
const issuedEmails: string[] = []

async function makeAccount() {
  const email = prefix + '-' + randomUUID() + '@example.test'
  const user = await prisma.user.create({ data: { email } })
  userIds.push(user.id)
  issuedEmails.push(email)
  return user
}

async function issueReset(
  user: { id: string; email: string },
  expiresAt = new Date(Date.now() + 60_000),
) {
  const token = randomBytes(32).toString('hex')
  await prisma.passwordResetToken.create({
    data: { tokenHash: hashResetToken(token), userId: user.id, issuedEmail: user.email, expiresAt },
  })
  return token
}

describe.skipIf(!integrationUrl)('account protection on disposable PostgreSQL', () => {
  beforeEach(() => {
    callbacks.length = 0
    vi.stubEnv('AUTH_SECRET', secret)
    vi.stubEnv('ACCOUNT_EMAIL_ORIGIN', 'https://accounts.example.test')
    vi.stubEnv('RESEND_API_KEY', 're_fixture')
    vi.stubEnv('EMAIL_FROM', 'Fixture <mail@example.test>')
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })
  afterAll(async () => {
    await prisma.verificationToken.deleteMany({ where: { identifier: { in: issuedEmails } } })
    await prisma.user.deleteMany({ where: { id: { in: userIds } } })
    await prisma.$disconnect()
  })

  it('acknowledges known and unknown requests, and defers issuance to localized mail', async () => {
    const account = await makeAccount()
    const mail = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', mail)

    const known = await requestPasswordResetAction(' ' + account.email.toUpperCase() + ' ', 'ar')
    const missing = await requestPasswordResetAction(prefix + '@example.test', 'ar')
    const verify = await resendVerificationAction(account.email, 'unsupported')
    expect(known).toEqual({ success: true })
    expect(missing).toEqual(known)
    expect(verify).toEqual(known)
    expect(mail).not.toHaveBeenCalled()

    for (const callback of callbacks) await callback()
    expect(mail).toHaveBeenCalledTimes(2)
    const [reset, verification] = mail.mock.calls.map(([, options]) => JSON.parse(options.body))
    expect(reset.html).toContain('dir="rtl" lang="ar"')
    expect(reset.text).toContain('https://accounts.example.test/ar/reset-password?')
    expect(verification.html).toContain('dir="ltr" lang="en"')
    expect(verification.text).toContain('https://accounts.example.test/en/verify-email?')
    expect(verification.html).toContain('&amp;email=')

    const token = new URL(verification.text.match(/https:\/\/\S+/)[0]).searchParams.get('token')!
    expect(await canVerifyEmail(account.email, token)).toBe(true)
    expect(
      (await prisma.user.findUniqueOrThrow({ where: { id: account.id } })).emailVerified,
    ).toBeNull()
    const outcomes = await Promise.all([
      verifyEmailAction(account.email, token),
      verifyEmailAction(account.email, token),
    ])
    expect(outcomes.filter((result) => result.success)).toHaveLength(1)
    expect(
      (await prisma.user.findUniqueOrThrow({ where: { id: account.id } })).emailVerified,
    ).toBeInstanceOf(Date)
  })

  it('keeps acknowledgements generic when delivery is rejected or unconfigured', async () => {
    const account = await makeAccount()
    const mail = vi.fn().mockResolvedValue(new Response(null, { status: 500 }))
    vi.stubGlobal('fetch', mail)
    expect(await requestPasswordResetAction(account.email)).toEqual({ success: true })
    await callbacks.shift()?.()
    expect(await prisma.passwordResetToken.count({ where: { userId: account.id } })).toBe(1)

    vi.stubEnv('RESEND_API_KEY', '')
    expect(await requestPasswordResetAction(account.email)).toEqual({ success: true })
    await callbacks.shift()?.()
    expect(await prisma.passwordResetToken.count({ where: { userId: account.id } })).toBe(1)
    expect(mail).toHaveBeenCalledTimes(1)
  })

  it('commits one of two outstanding resets, revokes prior JWTs and clears siblings', async () => {
    const account = await makeAccount()
    const [first, second] = await Promise.all([issueReset(account), issueReset(account)])
    const salt = 'authjs.session-token'
    const session = versionedSessionConfig()
    const oldJwt = await encode({ token: { sub: account.id, authVersion: 0 }, secret, salt })
    expect(await session.jwt.decode({ token: oldJwt, secret, salt })).toMatchObject({
      authVersion: 0,
    })

    const results = await Promise.all([
      resetPasswordAction({ token: first, password: 'Fixture-Password1!' }),
      resetPasswordAction({ token: second, password: 'Fixture-Password2!' }),
    ])
    expect(results.filter((result) => result.success)).toHaveLength(1)
    expect(await verifyPasswordResetToken(first)).toBe(false)
    expect(await verifyPasswordResetToken(second)).toBe(false)
    expect(await session.jwt.decode({ token: oldJwt, secret, salt })).toBeNull()

    const currentJwt = await encode({ token: { sub: account.id, authVersion: 1 }, secret, salt })
    expect(await session.jwt.decode({ token: currentJwt, secret, salt })).toMatchObject({
      authVersion: 1,
    })
  })

  it('rolls the token claim back when the account update fails', async () => {
    const account = await makeAccount()
    await prisma.user.update({ where: { id: account.id }, data: { authVersion: 2_147_483_647 } })
    const token = await issueReset(account)
    expect(await resetPasswordAction({ token, password: 'Fixture-Password3!' })).toMatchObject({
      success: false,
    })
    expect(await verifyPasswordResetToken(token)).toBe(true)

    await prisma.user.update({ where: { id: account.id }, data: { authVersion: 0 } })
    expect(await resetPasswordAction({ token, password: 'Fixture-Password3!' })).toEqual({
      success: true,
    })
  })

  it('rejects an OAuth link write admitted just before a committed reset', async () => {
    const account = await makeAccount()
    const token = await issueReset(account)
    const salt = 'authjs.session-token'
    const jwt = await encode({ token: { sub: account.id, authVersion: 0 }, secret, salt })
    const linking = versionedSessionConfig()
    expect(await linking.jwt.decode({ token: jwt, secret, salt })).toMatchObject({
      sub: account.id,
    })
    expect(await resetPasswordAction({ token, password: 'Fixture-Password4!' })).toEqual({
      success: true,
    })

    await expect(
      linking.adapter.linkAccount!({
        userId: account.id,
        type: 'oauth',
        provider: 'github',
        providerAccountId: prefix,
      }),
    ).rejects.toThrow('Session changed during account linking')
    expect(await prisma.account.count({ where: { userId: account.id } })).toBe(0)
  })

  it('rejects expired reset tokens and verification issued for a different account', async () => {
    const account = await makeAccount()
    const other = await makeAccount()
    const expired = await issueReset(account, new Date(Date.now() - 1000))
    expect(await verifyPasswordResetToken(expired)).toBe(false)

    const token = randomBytes(32).toString('hex')
    await prisma.verificationToken.create({
      data: {
        identifier: account.email,
        token: hashVerificationToken(other.id, token),
        expires: new Date(Date.now() + 60_000),
      },
    })
    expect(await verifyEmailAction(account.email, token)).toEqual({ success: false })
  })

  it('serializes concurrent reservations and protects newer admissions from a late clear', async () => {
    const account = await makeAccount()
    const pair = {
      key: admissionKey('fixture:pair', account.email),
      limit: 5,
      windowMs: 15 * MINUTE,
    }
    const source = {
      key: admissionKey('fixture:source', account.email),
      limit: 100,
      windowMs: 15 * MINUTE,
    }
    const admissions = await Promise.all(
      Array.from({ length: 9 }, () => reserveAdmission([pair, source])),
    )
    expect(admissions.filter(Boolean)).toHaveLength(5)
    expect(
      (await prisma.authRateBucket.findUniqueOrThrow({ where: { key: source.key } })).admissions,
    ).toBe(5)

    const earliest = admissions
      .flatMap((item) => item ?? [])
      .find(({ key, admissions }) => key === pair.key && admissions === 1)!
    await clearAdmission([earliest])
    expect(await reserveAdmission([pair, source])).toBeNull()

    await prisma.authRateBucket.update({
      where: { key: pair.key },
      data: { expiresAt: new Date(0) },
    })
    const newWindow = await reserveAdmission([pair, source])
    expect(newWindow?.find(({ key }) => key === pair.key)?.windowId).not.toBe(earliest.windowId)
    await clearAdmission([earliest])
    expect(
      (await prisma.authRateBucket.findUniqueOrThrow({ where: { key: pair.key } })).admissions,
    ).toBe(1)
    expect(trustedSource(new Headers({ 'x-bosla-client-ip': '::ffff:192.0.2.4' }))).toBe(
      '192.0.2.4',
    )
    expect(trustedSource(new Headers({ 'x-bosla-client-ip': '192.0.2.4, 192.0.2.5' }))).toBe(
      'unknown',
    )
  })
})

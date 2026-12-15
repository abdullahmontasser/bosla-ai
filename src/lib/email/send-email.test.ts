import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getEmailSender,
  sendPasswordResetEmail,
  sendTransactionalEmail,
  sendVerificationEmail,
} from './send-email'

const sender = { apiKey: 're_fixture', from: 'Bosla <mail@example.test>' }

describe('account email delivery', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('requires explicit service and sender configuration', () => {
    expect(getEmailSender({})).toBeNull()
    expect(getEmailSender({ RESEND_API_KEY: sender.apiKey })).toBeNull()
    expect(getEmailSender({ RESEND_API_KEY: sender.apiKey, EMAIL_FROM: sender.from })).toEqual(
      sender,
    )
  })

  it('renders a localized reset and uses HTTPS delivery without redirects', async () => {
    const deliver = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', deliver)
    const resetUrl = 'https://accounts.example.test/ar/reset-password?token=fixture'

    expect(
      await sendPasswordResetEmail({ to: 'fixture@example.test', lang: 'ar', resetUrl }, sender),
    ).toBe('sent')
    const [url, init] = deliver.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.redirect).toBe('error')
    expect(init.signal).toBeInstanceOf(AbortSignal)
    const mail = JSON.parse(init.body)
    expect(mail.html).toContain('dir="rtl" lang="ar"')
    expect(mail.text).toContain(resetUrl)
  })

  it('escapes verification URLs in HTML while preserving the text URL', async () => {
    const deliver = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', deliver)
    const verifyUrl =
      'https://accounts.example.test/en/verify-email?token=fixture&email=fixture%40example.test'

    await sendVerificationEmail({ to: 'fixture@example.test', lang: 'en', verifyUrl }, sender)
    const mail = JSON.parse(deliver.mock.calls[0][1].body)
    expect(mail.html).toContain('dir="ltr" lang="en"')
    expect(mail.html).toContain('&amp;email=')
    expect(mail.text).toContain(verifyUrl)
  })

  it('classifies provider failures without reading or returning the provider body', async () => {
    const readBody = vi.fn()
    const deliver = vi.fn().mockResolvedValue({ ok: false, text: readBody })
    expect(
      await sendTransactionalEmail(
        { to: 'fixture@example.test', subject: 'Fixture', html: '<p>Fixture</p>', text: 'Fixture' },
        sender,
        deliver,
      ),
    ).toBe('rejected')
    expect(readBody).not.toHaveBeenCalled()
  })
})

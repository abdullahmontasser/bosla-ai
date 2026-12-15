'use client'

import Link from 'next/link'
import { AlertCircle, CheckCircle2, Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useEmailVerification } from './useEmailVerification'
import { getAuthCopy } from './copy'

export function VerifyEmailCard({
  lang,
  email: initialEmail,
  token,
}: {
  lang: string
  email?: string
  token?: string
}) {
  const copy = getAuthCopy(lang)
  const { status, heading, email, setEmail, inputError, pending, confirm, resend } =
    useEmailVerification(lang, initialEmail, token)

  const Icon = status === 'invalid' ? AlertCircle : status === 'confirm' ? MailCheck : CheckCircle2
  const title = status === 'sent' ? copy.forgotPasswordSentTitle : copy.verifyEmailTitle
  const message =
    status === 'confirm'
      ? copy.verifyEmailPrompt
      : status === 'success'
        ? copy.verifyEmailSuccess
        : status === 'sent'
          ? copy.verifyEmailSent
          : copy.verifyEmailFailed

  return (
    <section className="space-y-5 rounded-lg border border-border/80 bg-card p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      <div aria-live="polite" className="space-y-2">
        <h1 ref={heading} tabIndex={-1} className="text-lg font-bold text-foreground">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      {status === 'confirm' && (
        <form onSubmit={confirm}>
          <Button type="submit" disabled={pending} className="min-h-11 w-full">
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {copy.verifyEmailTitle}
          </Button>
        </form>
      )}
      {status === 'invalid' && (
        <form onSubmit={resend} className="space-y-3 text-start">
          <label htmlFor="verify-email" className="text-sm font-semibold text-foreground">
            {copy.email}
          </label>
          <Input
            id="verify-email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={inputError}
            aria-describedby={inputError ? 'verify-email-error' : undefined}
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 bg-card"
          />
          {inputError && (
            <p id="verify-email-error" role="alert" className="text-sm text-destructive">
              {copy.emailValidation.invalid}
            </p>
          )}
          <Button type="submit" disabled={pending} className="min-h-11 w-full">
            {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {copy.resendVerification}
          </Button>
        </form>
      )}

      <Link
        href={status === 'success' ? `/${lang}/tailor` : `/${lang}/login`}
        className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {status === 'success' ? copy.goToWorkspace : copy.backToLogin}
      </Link>
    </section>
  )
}

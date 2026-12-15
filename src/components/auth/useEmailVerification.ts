import * as React from 'react'
import {
  resendVerificationAction,
  verifyEmailAction,
} from '@/app/actions/email-verification-actions'

export function useEmailVerification(lang: string, initialEmail?: string, token?: string) {
  const [status, setStatus] = React.useState(token ? 'confirm' : 'invalid')
  const [email, setEmail] = React.useState(initialEmail ?? '')
  const [inputError, setInputError] = React.useState(false)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const previousStatus = React.useRef(status)
  React.useEffect(() => {
    if (status !== previousStatus.current) heading.current?.focus()
    previousStatus.current = status
  }, [status])
  const [pending, startTransition] = React.useTransition()

  function confirm(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!initialEmail || !token || pending) return
    startTransition(async () => {
      try {
        const result = await verifyEmailAction(initialEmail, token)
        setStatus(result.success ? 'success' : 'invalid')
      } catch {
        setStatus('invalid')
      }
    })
  }

  function resend(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setInputError(false)
    startTransition(async () => {
      try {
        const result = await resendVerificationAction(email, lang)
        if (result.success) setStatus('sent')
        else setInputError(true)
      } catch {
        setStatus('sent')
      }
    })
  }

  return { status, heading, email, setEmail, inputError, pending, confirm, resend }
}

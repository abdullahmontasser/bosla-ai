'use server'

import { requestAccountMail } from '@/lib/auth/account-mail'
import { verifyEmailToken } from '@/lib/auth/email-verification'

export async function resendVerificationAction(email: string | FormData, lang?: string) {
  return requestAccountMail('verify', email instanceof FormData ? email.get('email') : email, lang)
}

export async function verifyEmailAction(email: string, token: string) {
  return verifyEmailToken(email, token)
}

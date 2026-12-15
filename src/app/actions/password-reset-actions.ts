'use server'

import { requestAccountMail } from '@/lib/auth/account-mail'
import { resetPasswordWithToken } from '@/lib/auth/password-reset'

export async function requestPasswordResetAction(email: string | FormData, lang?: string) {
  return requestAccountMail('reset', email instanceof FormData ? email.get('email') : email, lang)
}

export async function resetPasswordAction(input: { token: string; password: string } | FormData) {
  const token = input instanceof FormData ? input.get('token') : input?.token
  const password = input instanceof FormData ? input.get('password') : input?.password
  return resetPasswordWithToken(token, password)
}

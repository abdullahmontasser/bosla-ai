import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

export const AccountEmailSchema = z.string().trim().toLowerCase().max(254).email()

export function isAccountToken(token: unknown): token is string {
  return typeof token === 'string' && token.length === 64 && /^[a-f0-9]{64}$/.test(token)
}

type AccountRecord = { id: string; email: string; emailVerified: Date | null }
const emailWhitespace = [
  ...new Set(
    ' \t\n\r\v\f\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff',
  ),
].join('')

export async function findCanonicalAccount(email: string, db: Prisma.TransactionClient = prisma) {
  const matches = await db.$queryRaw<AccountRecord[]>`
    SELECT id, email, "emailVerified"
    FROM users
    WHERE lower(btrim(email, ${emailWhitespace})) = ${email}
    LIMIT 2
  `
  return matches.length === 1 && matches[0].email === email ? matches[0] : null
}

export async function lockAccount(db: Prisma.TransactionClient, id: string) {
  const [account] = await db.$queryRaw<{ authVersion: number }[]>`
    SELECT auth_version AS "authVersion" FROM users WHERE id = ${id} FOR UPDATE
  `
  return account ?? null
}

export async function withCanonicalAccount<T>(
  email: string,
  perform: (db: Prisma.TransactionClient, account: AccountRecord) => Promise<T>,
) {
  const candidate = await findCanonicalAccount(email)
  if (!candidate) return null

  return prisma.$transaction(async (db) => {
    if (!(await lockAccount(db, candidate.id))) return null
    const account = await findCanonicalAccount(email, db)
    if (account?.id !== candidate.id) return null
    return perform(db, account)
  })
}

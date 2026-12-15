import { PrismaAdapter } from '@auth/prisma-adapter'
import { decode, type JWT, type JWTDecodeParams } from 'next-auth/jwt'
import { prisma } from '@/lib/prisma'
import { lockAccount } from './account-record'

export function versionedSessionConfig() {
  // Auth.js calls this config factory once per invocation, including OAuth callbacks.
  let checkedSession: { userId: string; version: number } | undefined
  const adapter = PrismaAdapter(prisma)
  const linkAccount = adapter.linkAccount!

  adapter.linkAccount = async (account) => {
    const session = checkedSession
    if (!session || account.userId !== session.userId) {
      await linkAccount(account)
      return
    }

    await prisma.$transaction(async (db) => {
      const user = await lockAccount(db, session.userId)
      if (user?.authVersion !== session.version)
        throw new Error('Session changed during account linking')
      await db.account.create({ data: account })
    })
  }

  async function versionedDecode<Payload = JWT>(params: JWTDecodeParams): Promise<Payload | null> {
    checkedSession = undefined
    try {
      const decoded = await decode<Payload>(params)
      const token = decoded as JWT | null
      if (!token?.sub || typeof token.authVersion !== 'number') return null
      const user = await prisma.user.findUnique({
        where: { id: token.sub },
        select: { authVersion: true },
      })
      if (user?.authVersion !== token.authVersion) return null
      checkedSession = { userId: token.sub, version: token.authVersion }
      return decoded
    } catch {
      console.warn('[auth-session] decode_unavailable')
      return null
    }
  }

  return { adapter, jwt: { decode: versionedDecode } }
}

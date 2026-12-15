import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { SignInSchema } from '@/lib/validations/auth'
import { admissionKey, clearAdmission, MINUTE, reserveAdmission, trustedSource } from './admission'

const DUMMY_PASSWORD_HASH = '$2b$12$EvhOCViIQG6HVNwZSqPrruXYfXxS35WfyVLH7Zd8zt0UQ8GICB/Ju'

export async function authorizeCredentials(credentials: unknown, request: Request) {
  const parsed = SignInSchema.safeParse(credentials)
  if (!parsed.success) return null

  const { email, password } = parsed.data
  try {
    const source = trustedSource(request.headers)
    const pairKey = admissionKey('credentials:pair', source, email)
    const accountKey = admissionKey('credentials:account', email)
    const windowMs = 15 * MINUTE
    const reservations = await reserveAdmission([
      { key: pairKey, limit: 5, windowMs },
      { key: accountKey, limit: 20, windowMs },
      { key: admissionKey('credentials:source', source), limit: 100, windowMs },
    ])
    if (!reservations) return null

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        authVersion: true,
        passwordHash: true,
      },
    })
    const matched = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH)
    if (!user?.passwordHash || !matched) return null

    await clearAdmission(reservations.filter(({ key }) => key === pairKey || key === accountKey))
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      authVersion: user.authVersion,
    }
  } catch {
    console.warn('[auth-credentials] unavailable')
    return null
  }
}

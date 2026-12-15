import { createHmac, randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import { prisma } from '@/lib/prisma'

export const MINUTE = 60_000

export function trustedSource(headers: Pick<Headers, 'get'>): string {
  const value = headers.get('x-bosla-client-ip') ?? ''
  if (value.includes('%')) return 'unknown'
  if (isIP(value) === 4) return value
  if (isIP(value) !== 6) return 'unknown'

  const ipv6 = new URL(`http://[${value}]/`).hostname.slice(1, -1)
  const mapped = /^::ffff:([0-9a-f]+):([0-9a-f]+)$/.exec(ipv6)
  if (!mapped) return ipv6
  return mapped
    .slice(1)
    .flatMap((hex) => {
      const value = Number.parseInt(hex, 16)
      return [value >> 8, value & 255]
    })
    .join('.')
}

export function admissionKey(purpose: string, ...identity: string[]): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('Admission key unavailable')
  const key = createHmac('sha256', secret).update('bosla:auth-admission:v1').digest()
  return createHmac('sha256', key)
    .update(JSON.stringify([purpose, ...identity]))
    .digest('hex')
}

type Rule = { key: string; limit: number; windowMs: number }
type Reservation = { key: string; windowId: string; admissions: number }
type Bucket = Reservation & { expiresAt: Date }
const denied = Symbol('admission denied')

function isRetryable(error: unknown) {
  if (typeof error !== 'object' || error === null) return false
  const { code, meta } = error as { code?: string; meta?: { code?: string } }
  return code === 'P2034' || (code === 'P2010' && ['40001', '40P01'].includes(meta?.code ?? ''))
}

export async function reserveAdmission(rules: Rule[]): Promise<Reservation[] | null> {
  const ordered = [...rules].sort((a, b) => a.key.localeCompare(b.key))
  for (let attempt = 0; ; attempt += 1) {
    try {
      const reservations = await prisma.$transaction(async (db) => {
        const buckets: Bucket[] = []
        for (const { key } of ordered) {
          await db.$executeRaw`
            INSERT INTO auth_rate_buckets (key, window_id, admissions, expires_at)
            VALUES (${key}, ${randomUUID()}::uuid, 0, '1970-01-01')
            ON CONFLICT (key) DO NOTHING
          `
          const [bucket] = await db.$queryRaw<Bucket[]>`
            SELECT key, window_id AS "windowId", admissions, expires_at AS "expiresAt"
            FROM auth_rate_buckets WHERE key = ${key} FOR UPDATE
          `
          // Cleanup can delete an expired row between INSERT and SELECT.
          if (!bucket) throw { code: 'P2034' }
          buckets.push(bucket)
        }

        const [{ now }] = await db.$queryRaw<{ now: Date }[]>`
          SELECT clock_timestamp() AT TIME ZONE 'UTC' AS now
        `
        return Promise.all(
          buckets.map(({ key, windowId, admissions, expiresAt }, index) => {
            const { windowMs, limit } = ordered[index]
            const expired = expiresAt <= now
            if (!expired && admissions >= limit) throw denied
            return db.authRateBucket.update({
              where: { key },
              data: {
                windowId: expired ? randomUUID() : windowId,
                admissions: expired ? 1 : admissions + 1,
                expiresAt: expired ? new Date(now.getTime() + windowMs) : expiresAt,
              },
              select: { key: true, windowId: true, admissions: true },
            })
          }),
        )
      })
      await cleanExpiredAdmission()
      return reservations
    } catch (error) {
      if (error === denied) return null
      if (!isRetryable(error) || attempt >= 3) throw error
    }
  }
}

async function cleanExpiredAdmission() {
  try {
    await prisma.$executeRaw`
      DELETE FROM auth_rate_buckets WHERE key IN (
        SELECT key FROM auth_rate_buckets
        WHERE expires_at <= clock_timestamp() AT TIME ZONE 'UTC'
        ORDER BY expires_at LIMIT 100 FOR UPDATE SKIP LOCKED
      )
    `
  } catch {
    console.warn('[auth-admission] cleanup_failed')
  }
}

export async function clearAdmission(reservations: Reservation[]) {
  try {
    await prisma.authRateBucket.deleteMany({ where: { OR: reservations } })
  } catch {
    console.warn('[auth-admission] clear_failed')
  }
}

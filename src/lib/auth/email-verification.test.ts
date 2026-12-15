import { beforeEach, describe, expect, it, vi } from 'vitest'
import { prisma } from '@/lib/prisma'
import { canVerifyEmail, hashVerificationToken, verifyEmailToken } from './email-verification'

vi.mock('@/lib/prisma', () => ({ prisma: { $queryRaw: vi.fn(), $transaction: vi.fn() } }))

describe('verification capability', () => {
  beforeEach(() => vi.resetAllMocks())

  it('binds a capability to an account', () => {
    const raw = 'b'.repeat(64)
    expect(hashVerificationToken('first', raw)).not.toBe(hashVerificationToken('second', raw))
    expect(hashVerificationToken('first', raw)).not.toContain(raw)
  })

  it('reads eligibility without dispatching any write', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([{ id: 'fixture', email: 'fixture@example.test' }])
      .mockResolvedValueOnce([{ eligible: true }])

    expect(await canVerifyEmail('fixture@example.test', 'b'.repeat(64))).toBe(true)
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })

  it('rejects an invalid token before looking up the address', async () => {
    expect(await verifyEmailToken('fixture@example.test', 'invalid')).toEqual({ success: false })
    expect(prisma.$queryRaw).not.toHaveBeenCalled()
  })
})

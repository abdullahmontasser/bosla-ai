import { beforeEach, describe, expect, it, vi } from 'vitest'
import { prisma } from '@/lib/prisma'
import { hashResetToken, resetPasswordWithToken, verifyPasswordResetToken } from './password-reset'

vi.mock('@/lib/prisma', () => ({ prisma: { $queryRaw: vi.fn() } }))

describe('reset input and eligibility', () => {
  beforeEach(() => vi.resetAllMocks())

  it('hashes the raw token before storage', () => {
    const digest = hashResetToken('a'.repeat(64))
    expect(digest).toHaveLength(64)
    expect(digest).not.toBe('a'.repeat(64))
  })

  it('rejects malformed link and password inputs without a database read', async () => {
    expect(await verifyPasswordResetToken('short')).toBe(false)
    expect(await resetPasswordWithToken('a'.repeat(64), 'short')).toEqual({
      success: false,
      code: 'invalid_password',
    })
    expect(prisma.$queryRaw).not.toHaveBeenCalled()
  })

  it('returns eligibility without revealing account fields', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([{ userId: 'fixture', email: 'fixture@example.test' }])
      .mockResolvedValueOnce([{ id: 'fixture', email: 'fixture@example.test' }])

    expect(await verifyPasswordResetToken('a'.repeat(64))).toBe(true)
  })

  it('rejects a recovery address with ambiguous current ownership', async () => {
    vi.mocked(prisma.$queryRaw)
      .mockResolvedValueOnce([{ userId: 'fixture', email: 'fixture@example.test' }])
      .mockResolvedValueOnce([{ id: 'fixture', email: 'fixture@example.test' }, { id: 'other' }])

    expect(await verifyPasswordResetToken('a'.repeat(64))).toBe(false)
  })
})

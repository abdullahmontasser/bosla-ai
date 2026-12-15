import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  applicationFind: vi.fn(),
  move: vi.fn(),
  profileFind: vi.fn(),
  profileCreate: vi.fn(),
  profileUpdate: vi.fn(),
  resumeFind: vi.fn(),
  resumeUpdate: vi.fn(),
}))

vi.mock('@/auth', () => ({ auth: mocks.auth }))
vi.mock('@/lib/db/applications', () => ({ updateApplicationStatusAndOrder: mocks.move }))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    application: { findFirst: mocks.applicationFind },
    tailoredResume: { findFirst: mocks.resumeFind, updateMany: mocks.resumeUpdate },
    $transaction: (fn: (tx: unknown) => unknown) =>
      fn({
        profile: {
          findFirst: mocks.profileFind,
          create: mocks.profileCreate,
          update: mocks.profileUpdate,
        },
      }),
  },
}))

import {
  moveAgentApplication,
  saveAgentMemoryFact,
  updateAgentResumeSummary,
} from './agent-actions'

describe('agent actions', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.auth.mockResolvedValue({ user: { id: 'user-1' } })
  })

  it('rejects unauthenticated and invalid stage requests', async () => {
    expect((await moveAgentApplication('app', 'INVALID')).success).toBe(false)
    mocks.auth.mockResolvedValue(null)
    expect((await moveAgentApplication('app', 'OFFER')).success).toBe(false)
    expect(mocks.applicationFind).not.toHaveBeenCalled()
    expect(mocks.move).not.toHaveBeenCalled()
  })

  it('moves an application using the session user and target column order', async () => {
    mocks.applicationFind.mockResolvedValue({ sortOrder: 2000 })
    mocks.move.mockResolvedValue({ id: 'app' })
    expect(await moveAgentApplication('app', 'OFFER')).toEqual({
      success: true,
      application: { id: 'app' },
    })
    expect(mocks.move).toHaveBeenCalledWith('user-1', 'app', 'OFFER', 3000)
  })

  it('saves facts only to the user default profile', async () => {
    mocks.profileFind.mockResolvedValue({ id: 'profile', careerMemory: [] })
    const fact = {
      id: 'fact-1',
      category: 'skill',
      key: 'skill',
      value: 'SQL',
      createdAt: '2026-12-15T00:00:00.000Z',
    }
    expect(await saveAgentMemoryFact('en', fact)).toEqual({ success: true })
    expect(mocks.profileFind).toHaveBeenCalledWith({
      where: { userId: 'user-1', language: 'EN' },
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    })
    expect(mocks.profileUpdate).toHaveBeenCalledWith({
      where: { id: 'profile' },
      data: { careerMemory: [fact] },
    })
  })

  it('creates a default profile for a new candidate', async () => {
    mocks.profileFind.mockResolvedValue(null)
    mocks.profileCreate.mockResolvedValue({ id: 'new-profile', careerMemory: [] })
    expect(
      (
        await saveAgentMemoryFact('ar', {
          id: '1',
          category: 'skill',
          key: 'k',
          value: 'v',
          createdAt: '2026-12-15T00:00:00.000Z',
        })
      ).success,
    ).toBe(true)
    expect(mocks.profileCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: 'user-1', language: 'AR', isDefault: true }),
      }),
    )
  })

  it('reports failed writes', async () => {
    mocks.profileFind.mockResolvedValue(null)
    mocks.profileCreate.mockRejectedValue(new Error('Unavailable'))
    expect(
      (
        await saveAgentMemoryFact('ar', {
          id: '1',
          category: 'skill',
          key: 'k',
          value: 'v',
          createdAt: '2026-12-15T00:00:00.000Z',
        })
      ).success,
    ).toBe(false)
    expect(mocks.profileUpdate).not.toHaveBeenCalled()
  })

  it('updates an owned completed summary with a concurrency check', async () => {
    const updatedAt = new Date('2026-12-15')
    mocks.resumeFind.mockResolvedValue({
      id: 'resume',
      updatedAt,
      tailoredSummary: 'Before',
      tailoredContent: { tailoredSummary: 'Before', tailoredExperiences: [] },
    })
    mocks.resumeUpdate.mockResolvedValue({ count: 1 })
    expect((await updateAgentResumeSummary('resume', 'After', 'Before')).success).toBe(true)
    expect(mocks.resumeFind).toHaveBeenCalledWith({
      where: { id: 'resume', userId: 'user-1', status: 'COMPLETED' },
    })
    expect(mocks.resumeUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'resume', userId: 'user-1', updatedAt },
      }),
    )
  })

  it('rejects a stale summary without writing', async () => {
    mocks.resumeFind.mockResolvedValue({ tailoredSummary: 'Changed' })
    expect((await updateAgentResumeSummary('resume', 'After', 'Before')).success).toBe(false)
    expect(mocks.resumeUpdate).not.toHaveBeenCalled()
  })
})

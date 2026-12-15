// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ApplicationWithRelations } from '@/lib/db/applications'
import { useTailorAgentAdapter } from './use-tailor-agent-adapter'
import { useTrackerAgentAdapter } from './use-tracker-agent-adapter'

const actions = vi.hoisted(() => ({
  updateAgentResumeSummary: vi.fn(),
  moveAgentApplication: vi.fn(),
  saveAgentMemoryFact: vi.fn(),
}))
vi.mock('@/app/actions/agent-actions', () => actions)

describe('workbench adapters', () => {
  beforeEach(() => vi.resetAllMocks())

  it('optimistically updates a summary and restores it on persistence failure', async () => {
    const update = vi.fn()
    actions.updateAgentResumeSummary.mockResolvedValue({ success: false, error: 'Offline' })
    const { result } = renderHook(() => useTailorAgentAdapter('resume', 'Before', 'en', update))
    await act(async () => {
      await expect(
        result.current.applyMutation('summary', 'After', 'tailorResumeSection'),
      ).rejects.toThrow('Offline')
    })
    expect(update.mock.calls).toEqual([['After'], ['Before']])
    expect(actions.updateAgentResumeSummary).toHaveBeenCalledWith('resume', 'After', 'Before')
  })

  it('rejects changes to an unselected application and rolls back failed moves', async () => {
    const card = { id: 'app', status: 'SAVED' } as ApplicationWithRelations
    const update = vi.fn()
    actions.moveAgentApplication.mockResolvedValue({ success: false, error: 'Offline' })
    const { result } = renderHook(() => useTrackerAgentAdapter([card], 'app', 'en', update))
    await act(async () => {
      await expect(
        result.current.applyMutation('application:other', 'OFFER', 'updateApplicationStage'),
      ).rejects.toThrow()
      await expect(
        result.current.applyMutation('application:app', 'OFFER', 'updateApplicationStage'),
      ).rejects.toThrow('Offline')
    })
    expect(update.mock.calls).toEqual([[{ ...card, status: 'OFFER' }], [card]])
    expect(actions.moveAgentApplication).toHaveBeenCalledOnce()
  })
})

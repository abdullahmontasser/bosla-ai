// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { UIMessage } from 'ai'
import { useMemoryFacts } from './use-memory-facts'

describe('memory fact triage', () => {
  it('links facts to their source message and reports failed persistence', async () => {
    const output = vi.fn()
    const save = vi.fn().mockRejectedValue(new Error('Offline'))
    const messages = [
      {
        id: 'message-1',
        role: 'assistant',
        parts: [
          {
            type: 'tool-saveMemoryFact',
            toolCallId: 'call-1',
            state: 'input-available',
            input: {},
          },
        ],
      },
    ] as unknown as UIMessage[]
    const { result } = renderHook(() => useMemoryFacts(output, save, messages))
    act(() => {
      result.current.enqueueMemoryFact('call-1', { category: 'skill', key: 'Skill', value: 'SQL' })
    })
    expect(result.current.memoryFacts[0]).toMatchObject({
      id: 'call-1',
      sourceMessageId: 'message-1',
    })
    await act(async () => {
      expect(await result.current.acceptMemoryFact('call-1')).toBe(false)
    })
    expect(result.current.memoryFacts[0]).toMatchObject({ status: 'pending', error: 'Offline' })
    expect(output).not.toHaveBeenCalled()
  })
})

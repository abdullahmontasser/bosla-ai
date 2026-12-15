// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAgentChat } from './use-agent-chat'
import type { AgentContextPayload, WorkbenchAgentAdapter } from '@/types/agent'

// Mock @ai-sdk/react useChat hook
const mockAddToolOutput = vi.fn()
const mockSendMessage = vi.fn()
const mockRegenerate = vi.fn()
let capturedOnToolCall:
  | ((args: {
      toolCall: {
        toolCallId: string
        toolName: string
        args?: Record<string, unknown>
        input?: Record<string, unknown>
      }
    }) => Promise<void>)
  | undefined
let capturedOnError: ((err: Error) => void) | undefined

vi.mock('@ai-sdk/react', () => ({
  useChat: (options: {
    onToolCall?: (args: {
      toolCall: {
        toolCallId: string
        toolName: string
        args?: Record<string, unknown>
        input?: Record<string, unknown>
      }
    }) => Promise<void>
    onError?: (err: Error) => void
    messages?: unknown[]
  }) => {
    capturedOnToolCall = options.onToolCall
    capturedOnError = options.onError
    return {
      messages: options.messages || [],
      sendMessage: mockSendMessage,
      addToolOutput: mockAddToolOutput,
      status: 'ready',
      stop: vi.fn(),
      setMessages: vi.fn(),
      error: undefined,
      regenerate: mockRegenerate,
    }
  },
}))

describe('useAgentChat hook (covers: AC-3, AC-5, AC-6)', () => {
  const mockContext: AgentContextPayload = {
    page: 'tailor',
    locale: 'en',
    entityId: 'resume_abc',
  }

  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
  })

  afterEach(() => {
    window.localStorage.clear()
  })

  it('generates scoped localStorage cacheKey and restores/clears messages', () => {
    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
      }),
    )

    expect(result.current.cacheKey).toBe('bosla:agent-chat:user_1:tailor:resume_abc')

    // Test clearChat
    act(() => {
      window.localStorage.setItem(
        result.current.cacheKey,
        JSON.stringify([{ id: 'm1', role: 'user' }]),
      )
      result.current.clearChat()
    })

    expect(window.localStorage.getItem(result.current.cacheKey)).toBeNull()
    expect(result.current.hasCachedMessages).toBe(false)
  })

  it('enqueues mutating tool calls for HITL approval with before snapshot read from adapter', async () => {
    const mockAdapter: WorkbenchAgentAdapter = {
      getCurrentSnapshot: vi.fn().mockReturnValue('Original summary text before mutation'),
      applyMutation: vi.fn().mockResolvedValue({ rollback: vi.fn() }),
    }

    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
        adapter: mockAdapter,
      }),
    )

    // Simulate model dispatching mutating tool call
    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'tailorResumeSection',
            toolCallId: 'call_mut_1',
            args: {
              targetPath: 'profile.summary',
              targetLabel: 'Summary',
              content: 'Brand new tailored summary text',
              actionTitle: 'Rewrite Summary',
            },
          },
        })
      }
    })

    // Verified: approval queued with ground truth snapshot from adapter
    expect(result.current.approvalQueue).toHaveLength(1)
    const request = result.current.approvalQueue[0]
    expect(request.toolCallId).toBe('call_mut_1')
    expect(request.status).toBe('pending')
    expect(request.proposedChanges.before).toBe('Original summary text before mutation')
    expect(request.proposedChanges.after).toBe('Brand new tailored summary text')

    // Tool step status is awaiting_approval
    expect(result.current.toolSteps).toHaveLength(1)
    expect(result.current.toolSteps[0].status).toBe('awaiting_approval')
  })

  it('applies mutation optimistically upon approveRequest and delivers tool output', async () => {
    const mockRollback = vi.fn()
    const mockAdapter: WorkbenchAgentAdapter = {
      getCurrentSnapshot: vi.fn().mockReturnValue('Current text'),
      applyMutation: vi.fn().mockResolvedValue({ rollback: mockRollback }),
    }

    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
        adapter: mockAdapter,
      }),
    )

    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'tailorResumeSection',
            toolCallId: 'call_approve_test',
            args: {
              targetPath: 'summary',
              targetLabel: 'Summary',
              content: 'Approved new text',
            },
          },
        })
      }
    })

    let success = false
    await act(async () => {
      success = await result.current.approveRequest('call_approve_test')
    })

    expect(success).toBe(true)
    expect(mockAdapter.applyMutation).toHaveBeenCalledWith(
      'summary',
      'Approved new text',
      'tailorResumeSection',
    )
    expect(mockAddToolOutput).toHaveBeenCalledWith(
      expect.objectContaining({
        tool: 'tailorResumeSection',
        toolCallId: 'call_approve_test',
        output: expect.objectContaining({ approved: true, applied: true }),
      }),
    )
    expect(result.current.approvalQueue[0].status).toBe('approved')
    expect(result.current.toolSteps[0].status).toBe('completed')
    expect(mockRollback).not.toHaveBeenCalled()
  })

  it('executes immediate rollback when optimistic mutation fails', async () => {
    const mockAdapter: WorkbenchAgentAdapter = {
      getCurrentSnapshot: vi.fn().mockReturnValue('Initial text'),
      applyMutation: vi.fn().mockImplementation(() => {
        // Return rollback, then fail or reject
        throw new Error('Database locked or validation error')
      }),
    }

    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
        adapter: mockAdapter,
      }),
    )

    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'tailorResumeSection',
            toolCallId: 'call_fail_test',
            args: {
              targetPath: 'summary',
              targetLabel: 'Summary',
              content: 'Failing content',
            },
          },
        })
      }
    })

    let success = true
    await act(async () => {
      success = await result.current.approveRequest('call_fail_test')
    })

    expect(success).toBe(false)
    expect(result.current.approvalQueue[0].status).toBe('pending')
    expect(result.current.approvalQueue[0].error).toBe('Database locked or validation error')
    expect(result.current.toolSteps[0].status).toBe('failed')
  })

  it('enforces navigation entity guard: prevents mutation if active entityId differs from request', async () => {
    const mockAdapter: WorkbenchAgentAdapter = {
      getCurrentSnapshot: vi.fn().mockReturnValue('Initial'),
      applyMutation: vi.fn().mockResolvedValue({ rollback: vi.fn() }),
    }

    const { result, rerender } = renderHook(
      ({ ctx }) =>
        useAgentChat({
          userId: 'user_1',
          context: ctx,
          adapter: mockAdapter,
        }),
      { initialProps: { ctx: mockContext } },
    )

    // Enqueue request while on resume_abc
    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'tailorResumeSection',
            toolCallId: 'call_entity_guard',
            args: { targetPath: 'summary', targetLabel: 'Summary', content: 'Cross text' },
          },
        })
      }
    })

    // Candidate navigates to different resume (e.g. resume_xyz)
    rerender({ ctx: { ...mockContext, entityId: 'resume_xyz' } })

    let success = true
    await act(async () => {
      success = await result.current.approveRequest('call_entity_guard')
    })

    // Navigation guard blocked mutation!
    expect(success).toBe(false)
    expect(mockAdapter.applyMutation).not.toHaveBeenCalled()
    expect(result.current.approvalQueue[0].error).toContain('Entity mismatch')
  })

  it('rejects mutating request cleanly without touching workbench', async () => {
    const mockAdapter: WorkbenchAgentAdapter = {
      getCurrentSnapshot: vi.fn().mockReturnValue('Initial'),
      applyMutation: vi.fn(),
    }

    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
        adapter: mockAdapter,
      }),
    )

    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'tailorResumeSection',
            toolCallId: 'call_reject_test',
            args: { targetPath: 'summary', targetLabel: 'Summary', content: 'Unwanted' },
          },
        })
      }
    })

    let success = false
    await act(async () => {
      success = await result.current.rejectRequest('call_reject_test', 'User declined tone')
    })

    expect(success).toBe(true)
    expect(mockAdapter.applyMutation).not.toHaveBeenCalled()
    expect(mockAddToolOutput).toHaveBeenCalledWith(
      expect.objectContaining({
        tool: 'tailorResumeSection',
        toolCallId: 'call_reject_test',
        output: { approved: false, reason: 'User declined tone' },
      }),
    )
    expect(result.current.approvalQueue[0].status).toBe('rejected')
  })

  it('triage memory facts: enqueues, edits inline, accepts, and rejects', async () => {
    const saveMemoryFact = vi.fn().mockResolvedValue(undefined)
    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
        adapter: { getCurrentSnapshot: vi.fn(), applyMutation: vi.fn(), saveMemoryFact },
      }),
    )

    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'saveMemoryFact',
            toolCallId: 'call_fact_1',
            args: {
              category: 'skill',
              key: 'Framework',
              value: 'Next.js 15',
            },
          },
        })
      }
    })

    expect(result.current.memoryFacts).toHaveLength(1)
    expect(result.current.memoryFacts[0].value).toBe('Next.js 15')

    // Edit fact
    act(() => {
      result.current.editMemoryFact('call_fact_1', 'Next.js 16 App Router')
    })
    expect(result.current.memoryFacts[0].value).toBe('Next.js 16 App Router')

    // Accept fact
    await act(async () => {
      await result.current.acceptMemoryFact('call_fact_1')
    })
    expect(result.current.memoryFacts[0].status).toBe('accepted')
    expect(saveMemoryFact).toHaveBeenCalledWith(
      expect.objectContaining({ value: 'Next.js 16 App Router' }),
    )
    expect(mockAddToolOutput).toHaveBeenCalledWith(
      expect.objectContaining({
        tool: 'saveMemoryFact',
        toolCallId: 'call_fact_1',
        output: expect.objectContaining({ saved: true, value: 'Next.js 16 App Router' }),
      }),
    )
  })

  it('sweeps in-flight tool steps to failed upon network drop or stream error', async () => {
    const { result } = renderHook(() =>
      useAgentChat({
        userId: 'user_1',
        context: mockContext,
      }),
    )

    // Simulate inspection tool in calling state
    await act(async () => {
      if (capturedOnToolCall) {
        await capturedOnToolCall({
          toolCall: {
            toolName: 'inspectJobPosting',
            toolCallId: 'call_inspect_err',
            args: { jobPostingId: 'job_1' },
          },
        })
      }
    })

    expect(result.current.toolSteps[0].status).toBe('calling')

    // Simulate network drop error
    act(() => {
      if (capturedOnError) {
        capturedOnError(new Error('Network connection dropped unexpectedly'))
      }
    })

    expect(result.current.toolSteps[0].status).toBe('failed')
    expect(result.current.toolSteps[0].error).toContain('Network connection dropped')
  })

  it('queues SDK input calls and rejects stale proposals after another approval', async () => {
    let snapshot = 'Before'
    const applyMutation = vi.fn(async (_path: string, value: string) => {
      snapshot = value
      return {
        rollback: () => {
          snapshot = 'Before'
        },
      }
    })
    const adapter = { getCurrentSnapshot: () => snapshot, applyMutation }
    const { result } = renderHook(() => useAgentChat({ context: mockContext, adapter }))
    await act(async () => {
      for (const id of ['first', 'second']) {
        await capturedOnToolCall?.({
          toolCall: {
            toolName: 'tailorResumeSection',
            toolCallId: id,
            input: { targetPath: 'summary', targetLabel: 'Summary', content: id },
          },
        })
      }
    })
    expect(result.current.approvalQueue).toHaveLength(2)
    await act(async () => {
      expect(await result.current.approveRequest('first')).toBe(true)
    })
    await act(async () => {
      expect(await result.current.approveRequest('second')).toBe(false)
    })
    expect(applyMutation).toHaveBeenCalledTimes(1)
    expect(result.current.activeApproval?.error).toContain('workbench changed')
  })

  it('keeps a persisted change when delivering the tool result fails', async () => {
    const rollback = vi.fn()
    const adapter = {
      getCurrentSnapshot: () => 'Before',
      applyMutation: vi.fn().mockResolvedValue({ rollback }),
    }
    const { result } = renderHook(() => useAgentChat({ context: mockContext, adapter }))
    await act(async () => {
      await capturedOnToolCall?.({
        toolCall: {
          toolName: 'tailorResumeSection',
          toolCallId: 'call',
          input: { targetPath: 'summary', targetLabel: 'Summary', content: 'After' },
        },
      })
    })
    mockAddToolOutput.mockImplementationOnce(() => {
      throw new Error('Transport failed')
    })
    await act(async () => {
      expect(await result.current.approveRequest('call')).toBe(true)
    })
    expect(rollback).not.toHaveBeenCalled()
    expect(result.current.approvalQueue[0].status).toBe('approved')
  })

  it('continues a queue of independent application changes in order', async () => {
    const stages: Record<string, string> = { 'application:a': 'SAVED', 'application:b': 'APPLIED' }
    const applyMutation = vi.fn(async (path: string, value: string) => {
      const previous = stages[path]
      stages[path] = value
      return {
        rollback: () => {
          stages[path] = previous
        },
      }
    })
    const adapter = { getCurrentSnapshot: (path: string) => stages[path], applyMutation }
    const { result } = renderHook(() =>
      useAgentChat({
        context: { page: 'tracker', locale: 'en' },
        adapter,
      }),
    )
    await act(async () => {
      for (const id of ['a', 'b']) {
        await capturedOnToolCall?.({
          toolCall: {
            toolName: 'updateApplicationStage',
            toolCallId: id,
            input: { applicationId: id, newStage: 'OFFER' },
          },
        })
      }
    })
    expect(result.current.activeApproval?.toolCallId).toBe('a')
    await act(async () => {
      expect(await result.current.approveRequest('a')).toBe(true)
    })
    expect(result.current.activeApproval?.toolCallId).toBe('b')
    await act(async () => {
      expect(await result.current.approveRequest('b')).toBe(true)
    })
    expect(stages).toEqual({ 'application:a': 'OFFER', 'application:b': 'OFFER' })
    expect(result.current.activeApproval).toBeUndefined()
  })

  it('retries a failed inspection after a stream error', async () => {
    const { result } = renderHook(() => useAgentChat({ context: mockContext }))
    await act(async () => {
      await capturedOnToolCall?.({
        toolCall: {
          toolName: 'inspectJobPosting',
          toolCallId: 'inspect',
          input: { jobPostingId: 'job' },
        },
      })
    })
    act(() => capturedOnError?.(new Error('Offline')))
    expect(result.current.toolSteps[0].status).toBe('failed')
    await act(async () => {
      await result.current.retryToolStep('inspect')
    })
    expect(result.current.toolSteps[0].status).toBe('calling')
    expect(mockRegenerate).toHaveBeenCalledOnce()
  })
})

'use client'

import { useCallback, useMemo } from 'react'
import { useChat } from '@ai-sdk/react'
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
  type UIMessage,
} from 'ai'
import type {
  AgentContextPayload,
  AgentToolStep,
  HitlApprovalRequest,
  MemoryFact,
  WorkbenchAgentAdapter,
} from '@/types/agent'
import { AGENT_TOOLS_REGISTRY } from '@/types/agent'
import { useAgentStorage } from './agent/use-agent-storage'
import { useAgentToolSteps } from './agent/use-agent-tool-steps'
import { useHitlQueue } from './agent/use-hitl-queue'
import { useMemoryFacts } from './agent/use-memory-facts'

export interface UseAgentChatOptions {
  userId?: string
  context: AgentContextPayload
  adapter?: WorkbenchAgentAdapter
  initialMessages?: UIMessage[]
  api?: string
  onToolStepChange?: (steps: AgentToolStep[]) => void
  onApprovalRequest?: (request: HitlApprovalRequest) => void
  onMemoryFact?: (fact: MemoryFact) => void
}

export interface UseAgentChatReturn {
  messages: UIMessage[]
  status: 'submitted' | 'streaming' | 'ready' | 'error'
  error: Error | undefined
  sendMessage: (text: string) => Promise<void>
  stop: () => void
  clearChat: () => void
  setMessages: (messages: UIMessage[] | ((prev: UIMessage[]) => UIMessage[])) => void
  toolSteps: AgentToolStep[]
  activeStep: AgentToolStep | undefined
  retryToolStep: (toolCallId: string) => Promise<void>
  approvalQueue: HitlApprovalRequest[]
  activeApproval: HitlApprovalRequest | undefined
  approveRequest: (toolCallId: string) => Promise<boolean>
  rejectRequest: (toolCallId: string, reason?: string) => Promise<boolean>
  memoryFacts: MemoryFact[]
  acceptMemoryFact: (factId: string) => Promise<boolean>
  rejectMemoryFact: (factId: string) => Promise<boolean>
  editMemoryFact: (factId: string, newValue: string) => void
  cacheKey: string
  hasCachedMessages: boolean
}

export function useAgentChat({
  userId,
  context,
  adapter,
  initialMessages = [],
  api = '/api/agent',
  onToolStepChange,
  onApprovalRequest,
  onMemoryFact,
}: UseAgentChatOptions): UseAgentChatReturn {
  const transport = useMemo(() => {
    return new DefaultChatTransport({
      api,
      prepareSendMessagesRequest: ({ messages, body }) => ({
        body: { messages, context, ...body },
      }),
    })
  }, [api, context])

  const {
    messages,
    sendMessage: baseSendMessage,
    addToolOutput,
    status,
    stop,
    setMessages,
    error,
    regenerate,
  } = useChat({
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    messages: initialMessages,
    onError: (err) => {
      console.error('Agent chat stream error:', err)
      sweepInFlightErrors(err.message || 'Stream interrupted')
    },
    async onToolCall({ toolCall }) {
      if ('dynamic' in toolCall && toolCall.dynamic) return
      const toolName = toolCall.toolName
      const toolCallId = toolCall.toolCallId
      const callArgs =
        (toolCall as unknown as { input?: Record<string, unknown>; args?: Record<string, unknown> })
          .input ||
        (toolCall as unknown as { args?: Record<string, unknown> }).args ||
        {}

      registerToolCall(toolName, toolCallId, callArgs)

      if (AGENT_TOOLS_REGISTRY[toolName]?.isMutating) {
        const req = enqueueApproval(toolName, toolCallId, callArgs)
        if (onApprovalRequest) onApprovalRequest(req)
      }

      if (toolName === 'saveMemoryFact') {
        const fact = enqueueMemoryFact(toolCallId, callArgs)
        if (onMemoryFact) onMemoryFact(fact)
      }
    },
  })

  const { cacheKey, clearStorage, hasCachedMessages } = useAgentStorage(
    userId,
    context,
    initialMessages,
    messages,
    setMessages,
  )

  const {
    toolSteps,
    setToolSteps,
    activeStep,
    registerToolCall,
    markStepFailed,
    markStepCompleted,
    sweepInFlightErrors,
  } = useAgentToolSteps(messages, onToolStepChange)

  const {
    approvalQueue,
    setApprovalQueue,
    activeApproval,
    enqueueApproval,
    approveRequest,
    rejectRequest,
  } = useHitlQueue(adapter, context, addToolOutput, markStepCompleted, markStepFailed)

  const {
    memoryFacts,
    setMemoryFacts,
    enqueueMemoryFact,
    acceptMemoryFact,
    rejectMemoryFact,
    editMemoryFact,
  } = useMemoryFacts(addToolOutput, adapter?.saveMemoryFact, messages)

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return
      await baseSendMessage({ text: text.trim() })
    },
    [baseSendMessage],
  )

  const clearChat = useCallback(() => {
    clearStorage()
    setToolSteps([])
    setApprovalQueue([])
    setMemoryFacts([])
  }, [clearStorage, setToolSteps, setApprovalQueue, setMemoryFacts])

  const retryToolStep = useCallback(
    async (toolCallId: string) => {
      setToolSteps((prev) =>
        prev.map((s) =>
          s.toolCallId === toolCallId
            ? { ...s, status: 'calling', error: undefined, startedAt: Date.now() }
            : s,
        ),
      )
      await regenerate()
    },
    [regenerate, setToolSteps],
  )

  return {
    messages,
    status,
    error,
    sendMessage,
    stop,
    clearChat,
    setMessages,
    toolSteps,
    activeStep,
    retryToolStep,
    approvalQueue,
    activeApproval,
    approveRequest,
    rejectRequest,
    memoryFacts,
    acceptMemoryFact,
    rejectMemoryFact,
    editMemoryFact,
    cacheKey,
    hasCachedMessages,
  }
}

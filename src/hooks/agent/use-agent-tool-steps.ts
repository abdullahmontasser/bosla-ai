'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import type { UIMessage } from 'ai'
import type { AgentToolStep, ToolStepStatus } from '@/types/agent'
import { AGENT_TOOLS_REGISTRY } from '@/types/agent'

interface GenericToolPart {
  type: string
  toolCallId?: string
  toolName?: string
  state?: string
  input?: Record<string, unknown>
  output?: unknown
  result?: unknown
  errorText?: string
  args?: Record<string, unknown>
}

export function useAgentToolSteps(
  messages: UIMessage[],
  onToolStepChange?: (steps: AgentToolStep[]) => void,
) {
  const [toolSteps, setToolSteps] = useState<AgentToolStep[]>([])

  useEffect(() => {
    if (!messages || messages.length === 0) return

    for (const msg of messages) {
      if (msg.role !== 'assistant' || !Array.isArray(msg.parts)) continue

      for (const part of msg.parts as GenericToolPart[]) {
        const isToolPart =
          (typeof part.type === 'string' && part.type.startsWith('tool-')) ||
          part.type === 'tool-call' ||
          part.type === 'tool-result'

        if (!isToolPart || !part.toolCallId) continue

        const toolName = part.type.startsWith('tool-')
          ? part.type.replace(/^tool-/, '')
          : part.toolName || 'unknown'

        const toolCallId = part.toolCallId
        const toolMeta = AGENT_TOOLS_REGISTRY[toolName]
        const isMutating = Boolean(toolMeta?.isMutating || toolName === 'saveMemoryFact')

        let derivedStatus: ToolStepStatus = isMutating ? 'awaiting_approval' : 'calling'
        if (
          part.state === 'output-available' ||
          part.result !== undefined ||
          part.output !== undefined
        ) {
          derivedStatus = 'completed'
        } else if (
          part.state === 'output-error' ||
          part.errorText ||
          part.state === 'output-denied'
        ) {
          derivedStatus = 'failed'
        }

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setToolSteps((prev) => {
          const existing = prev.find((s) => s.toolCallId === toolCallId)
          if (existing) {
            if (existing.status === 'awaiting_approval' && derivedStatus === 'calling') {
              return prev
            }
            if (existing.status !== derivedStatus) {
              return prev.map((s) =>
                s.toolCallId === toolCallId
                  ? {
                      ...s,
                      status: derivedStatus,
                      result: part.output ?? part.result ?? s.result,
                      error: part.errorText ?? s.error,
                      completedAt: derivedStatus === 'completed' ? Date.now() : s.completedAt,
                    }
                  : s,
              )
            }
            return prev
          }

          const now = Date.now()
          return [
            ...prev,
            {
              toolCallId,
              toolName,
              args: part.input || part.args || {},
              status: derivedStatus,
              result: part.output ?? part.result,
              error: part.errorText,
              startedAt: now,
              approvalRequestedAt: isMutating ? now : undefined,
              completedAt: derivedStatus === 'completed' ? now : undefined,
            },
          ]
        })
      }
    }
  }, [messages])

  useEffect(() => {
    if (onToolStepChange) {
      onToolStepChange(toolSteps)
    }
  }, [toolSteps, onToolStepChange])

  const registerToolCall = useCallback(
    (toolName: string, toolCallId: string, args: Record<string, unknown> = {}) => {
      const toolMeta = AGENT_TOOLS_REGISTRY[toolName]
      const isMutating = Boolean(toolMeta?.isMutating || toolName === 'saveMemoryFact')
      const now = Date.now()

      setToolSteps((prev) => {
        const existingIdx = prev.findIndex((s) => s.toolCallId === toolCallId)
        const newStep: AgentToolStep = {
          toolCallId,
          toolName,
          args,
          status: isMutating ? 'awaiting_approval' : 'calling',
          startedAt: existingIdx >= 0 ? prev[existingIdx].startedAt : now,
          approvalRequestedAt: isMutating ? now : undefined,
        }

        if (existingIdx >= 0) {
          const updated = [...prev]
          updated[existingIdx] = { ...prev[existingIdx], ...newStep }
          return updated
        }
        return [...prev, newStep]
      })
    },
    [],
  )

  const markStepFailed = useCallback((toolCallId: string, error: string) => {
    setToolSteps((prev) =>
      prev.map((s) => (s.toolCallId === toolCallId ? { ...s, status: 'failed', error } : s)),
    )
  }, [])

  const markStepCompleted = useCallback((toolCallId: string) => {
    setToolSteps((prev) =>
      prev.map((s) =>
        s.toolCallId === toolCallId ? { ...s, status: 'completed', completedAt: Date.now() } : s,
      ),
    )
  }, [])

  const sweepInFlightErrors = useCallback((errorMessage: string) => {
    setToolSteps((prev) =>
      prev.map((step) =>
        step.status === 'calling' ? { ...step, status: 'failed', error: errorMessage } : step,
      ),
    )
  }, [])

  const activeStep = useMemo(() => {
    return (
      toolSteps.find((s) => s.status === 'calling' || s.status === 'awaiting_approval') ||
      toolSteps[toolSteps.length - 1]
    )
  }, [toolSteps])

  return {
    toolSteps,
    setToolSteps,
    activeStep,
    registerToolCall,
    markStepFailed,
    markStepCompleted,
    sweepInFlightErrors,
  }
}

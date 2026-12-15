'use client'

import { useState } from 'react'
import type { UseAgentChatReturn } from '@/hooks/use-agent-chat'
import type { HitlApprovalRequest, MemoryFact } from '@/types/agent'

export function useAgentShowcase(locale: 'ar' | 'en') {
  const [summary, setSummary] = useState('Backend engineer')
  const [request, setRequest] = useState<HitlApprovalRequest>()
  const [fact, setFact] = useState<MemoryFact>()
  const [messages, setMessages] = useState<UseAgentChatReturn['messages']>([])
  const [step, setStep] = useState<UseAgentChatReturn['toolSteps'][number]>()

  function propose(kind: 'edit' | 'fact') {
    const id = String(Date.now())
    if (kind === 'edit') {
      setRequest({
        toolCallId: id,
        toolName: 'tailorResumeSection',
        actionTitle: locale === 'ar' ? 'تعديل الملخص' : 'Update summary',
        description: locale === 'ar' ? 'راجع التعديل المقترح' : 'Review the proposed change',
        proposedChanges: {
          targetLabel: 'Summary',
          targetPath: 'summary',
          before: summary,
          after: 'Backend engineer specializing in APIs',
        },
        status: 'pending',
        context: { page: 'workspace', locale },
      })
      setStep({
        toolCallId: id,
        toolName: 'tailorResumeSection',
        args: {},
        status: 'awaiting_approval',
        startedAt: Date.now(),
      })
    } else {
      setFact({
        id,
        category: 'skill',
        key: 'skill',
        value: 'PostgreSQL',
        status: 'pending',
        createdAt: new Date().toISOString(),
      })
    }
  }

  async function decide(id: string, approved: boolean) {
    if (!request || request.toolCallId !== id) return false
    if (approved) setSummary(request.proposedChanges.after)
    setRequest({ ...request, status: approved ? 'approved' : 'rejected' })
    setStep((previous) => previous && { ...previous, status: 'completed', completedAt: Date.now() })
    return true
  }

  const chat: UseAgentChatReturn = {
    messages,
    status: 'ready',
    error: undefined,
    sendMessage: async (text) => {
      if (!text.trim()) return
      setMessages((previous) => [
        ...previous,
        { id: String(Date.now()), role: 'user', parts: [{ type: 'text', text }] },
      ])
      propose(text.toLowerCase().includes('skill') || text.includes('مهارة') ? 'fact' : 'edit')
    },
    stop: () => {},
    clearChat: () => {
      setMessages([])
      setRequest(undefined)
      setFact(undefined)
      setStep(undefined)
    },
    setMessages: (next) => setMessages(next),
    toolSteps: step ? [step] : [],
    activeStep: step,
    retryToolStep: async () => propose('edit'),
    approvalQueue: request ? [request] : [],
    activeApproval: request?.status === 'pending' ? request : undefined,
    approveRequest: (id) => decide(id, true),
    rejectRequest: (id) => decide(id, false),
    memoryFacts: fact ? [fact] : [],
    acceptMemoryFact: async (id) => {
      if (!fact || fact.id !== id) return false
      setFact({ ...fact, status: 'accepted' })
      return true
    },
    rejectMemoryFact: async (id) => {
      if (!fact || fact.id !== id) return false
      setFact({ ...fact, status: 'rejected' })
      return true
    },
    editMemoryFact: (id, value) => {
      if (fact?.id === id && value.trim()) setFact({ ...fact, value: value.trim() })
    },
    cacheKey: 'showcase',
    hasCachedMessages: false,
  }
  return { chat, summary, propose }
}

'use client'

import { useRef, useState } from 'react'
import type { UseAgentChatReturn } from '@/hooks/use-agent-chat'
import type { AgentToolStep, HitlApprovalRequest, MemoryFact } from '@/types/agent'

export function useAgentShowcase(locale: 'ar' | 'en') {
  const ar = locale === 'ar'
  const original = ar ? 'مهندس برمجيات' : 'Backend engineer'
  const revised = ar
    ? 'مهندس برمجيات متخصص في تطوير واجهات البرمجة'
    : 'Backend engineer specializing in APIs'
  const scenarios = {
    idle: ar ? 'جاهز' : 'Idle',
    calling: ar ? 'تشغيل الأداة' : 'Run tool',
    edit: ar ? 'اقتراح تعديل' : 'Propose edit',
    fact: ar ? 'اقتراح معلومة' : 'Propose fact',
    error: ar ? 'خطأ في الأداة' : 'Tool error',
    saving: ar ? 'جارٍ الحفظ' : 'Saving',
    conflict: ar ? 'خطأ في الحفظ' : 'Save error',
  }
  const sequence = useRef(0)
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState(original)
  const [request, setRequest] = useState<HitlApprovalRequest>()
  const [fact, setFact] = useState<MemoryFact>()
  const [messages, setMessages] = useState<UseAgentChatReturn['messages']>([])
  const [step, setStep] = useState<AgentToolStep>()

  function reset() {
    setSummary(original)
    setMessages([])
    setRequest(undefined)
    setFact(undefined)
    setStep(undefined)
  }

  function propose(kind: keyof typeof scenarios, prompt?: string) {
    const id = String(++sequence.current)
    const now = Date.now()
    const isSaving = kind === 'saving'
    const error =
      kind === 'conflict'
        ? ar
          ? 'تعذر الحفظ. حاول مرة أخرى.'
          : 'Save failed. Try again.'
        : undefined
    const edit = kind === 'edit' || isSaving || kind === 'conflict'
    const toolName = kind === 'fact' ? 'saveMemoryFact' : 'tailorResumeSection'
    setOpen(true)
    const message: UseAgentChatReturn['messages'][number] = {
      id,
      role: prompt ? 'user' : 'assistant',
      parts: [{ type: 'text', text: prompt ?? scenarios[kind] }],
    }
    setMessages((previous) => (prompt ? [...previous, message] : [message]))
    setStep({
      toolCallId: id,
      toolName,
      args: {},
      startedAt: now,
      status: edit
        ? 'awaiting_approval'
        : kind === 'error'
          ? 'failed'
          : kind === 'fact'
            ? 'completed'
            : kind,
      approvalRequestedAt: edit ? now : undefined,
      completedAt: kind === 'error' || kind === 'fact' ? now : undefined,
      error:
        kind === 'error'
          ? ar
            ? 'تعذر تشغيل الأداة. أعد المحاولة.'
            : 'Tool failed. Retry to review the edit.'
          : undefined,
    })
    setRequest(
      edit
        ? {
            toolCallId: id,
            toolName,
            isSaving,
            error,
            actionTitle: ar ? 'تعديل الملخص' : 'Update summary',
            description: ar ? 'راجع التعديل المقترح' : 'Review the proposed change',
            proposedChanges: {
              targetLabel: ar ? 'الملخص' : 'Summary',
              targetPath: 'summary',
              before: summary,
              after: summary === original ? revised : original,
            },
            status: 'pending',
            context: { page: 'workspace', locale },
          }
        : undefined,
    )
    setFact(
      kind === 'fact' || isSaving || error
        ? {
            id,
            category: 'skill',
            key: ar ? 'مهارة' : 'Skill',
            value: 'PostgreSQL',
            isSaving,
            error,
            status: 'pending',
            createdAt: new Date(now).toISOString(),
          }
        : undefined,
    )
  }

  async function decide(id: string, approved: boolean) {
    if (!request || request.toolCallId !== id || request.status !== 'pending' || request.isSaving)
      return false
    if (approved) setSummary(request.proposedChanges.after)
    setRequest({ ...request, error: undefined, status: approved ? 'approved' : 'rejected' })
    const completedAt = Date.now()
    setStep((previous) => previous && { ...previous, status: 'completed', completedAt })
    return true
  }

  async function decideFact(id: string, accepted: boolean) {
    if (!fact || fact.id !== id || fact.status !== 'pending' || fact.isSaving) return false
    setFact({ ...fact, error: undefined, status: accepted ? 'accepted' : 'rejected' })
    return true
  }

  const chat: UseAgentChatReturn = {
    messages,
    status: step?.error
      ? 'error'
      : step?.status === 'calling'
        ? 'streaming'
        : step?.status === 'idle'
          ? 'submitted'
          : 'ready',
    error: step?.error ? new Error(step.error) : undefined,
    sendMessage: async (text) => {
      if (text.trim()) propose(/skill|مهار/i.test(text) ? 'fact' : 'edit', text.trim())
    },
    stop: () => setStep(undefined),
    clearChat: reset,
    setMessages,
    toolSteps: step ? [step] : [],
    activeStep: step,
    retryToolStep: async (id) => {
      if (step?.toolCallId === id && step.status === 'failed') propose('edit')
    },
    approvalQueue: request ? [request] : [],
    activeApproval: request?.status === 'pending' ? request : undefined,
    approveRequest: (id) => decide(id, true),
    rejectRequest: (id) => decide(id, false),
    memoryFacts: fact ? [fact] : [],
    acceptMemoryFact: (id) => decideFact(id, true),
    rejectMemoryFact: (id) => decideFact(id, false),
    editMemoryFact: (id, value) => {
      if (fact?.id === id && fact.status === 'pending' && !fact.isSaving && value.trim())
        setFact({ ...fact, value: value.trim() })
    },
    cacheKey: 'showcase',
    hasCachedMessages: false,
  }
  return { chat, summary, propose, scenarios, open, setOpen, reset }
}

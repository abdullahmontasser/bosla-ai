'use client'

import { useState, useCallback, useEffect } from 'react'
import type { UIMessage } from 'ai'
import type { MemoryFact } from '@/types/agent'

export function useMemoryFacts(
  addToolOutput: (args: { tool: never; toolCallId: string; output: unknown }) => void,
  saveMemoryFact?: (fact: MemoryFact) => Promise<void>,
  messages: UIMessage[] = [],
) {
  const [memoryFacts, setMemoryFacts] = useState<MemoryFact[]>([])

  useEffect(() => {
    const sources = new Map<string, string>()
    for (const message of messages) {
      if (message.role !== 'assistant') continue
      for (const part of message.parts) {
        if ('toolCallId' in part) sources.set(part.toolCallId, message.id)
      }
    }
    if (!sources.size) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMemoryFacts((facts) => {
      if (!facts.some((fact) => !fact.sourceMessageId && sources.has(fact.id))) return facts
      return facts.map((fact) => ({
        ...fact,
        sourceMessageId: fact.sourceMessageId ?? sources.get(fact.id),
      }))
    })
  }, [messages, memoryFacts])

  const enqueueMemoryFact = useCallback(
    (toolCallId: string, callArgs: Record<string, unknown> = {}) => {
      const fact: MemoryFact = {
        id: toolCallId,
        category: (callArgs.category as MemoryFact['category']) || 'skill',
        key: (callArgs.key as string) || '',
        value: (callArgs.value as string) || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      }

      setMemoryFacts((prev) => {
        if (prev.some((f) => f.id === fact.id)) return prev
        return [...prev, fact]
      })
      return fact
    },
    [],
  )

  const acceptMemoryFact = useCallback(
    async (factId: string): Promise<boolean> => {
      const fact = memoryFacts.find((f) => f.id === factId)
      if (!fact || fact.status !== 'pending' || fact.isSaving) return false

      setMemoryFacts((prev) =>
        prev.map((f) => (f.id === factId ? { ...f, isSaving: true, error: undefined } : f)),
      )

      try {
        if (!saveMemoryFact) throw new Error('No profile is connected to save this fact')
        await saveMemoryFact(fact)
        try {
          addToolOutput({
            tool: 'saveMemoryFact' as never,
            toolCallId: fact.id,
            output: { saved: true, category: fact.category, key: fact.key, value: fact.value },
          })
        } catch (error) {
          console.error('Failed to deliver the saved memory fact:', error)
        }

        setMemoryFacts((prev) =>
          prev.map((f) => (f.id === factId ? { ...f, status: 'accepted', isSaving: false } : f)),
        )
        return true
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save memory fact'
        setMemoryFacts((prev) =>
          prev.map((f) => (f.id === factId ? { ...f, isSaving: false, error: msg } : f)),
        )
        return false
      }
    },
    [memoryFacts, addToolOutput, saveMemoryFact],
  )

  const rejectMemoryFact = useCallback(
    async (factId: string): Promise<boolean> => {
      const fact = memoryFacts.find((f) => f.id === factId)
      if (!fact || fact.status !== 'pending' || fact.isSaving) return false

      try {
        addToolOutput({
          tool: 'saveMemoryFact' as never,
          toolCallId: fact.id,
          output: { saved: false, reason: 'rejected_by_user' },
        })

        setMemoryFacts((prev) =>
          prev.map((f) => (f.id === factId ? { ...f, status: 'rejected', isSaving: false } : f)),
        )
        return true
      } catch {
        return false
      }
    },
    [memoryFacts, addToolOutput],
  )

  const editMemoryFact = useCallback((factId: string, newValue: string) => {
    if (!newValue.trim()) return
    setMemoryFacts((prev) =>
      prev.map((f) => (f.id === factId ? { ...f, value: newValue.trim() } : f)),
    )
  }, [])

  return {
    memoryFacts,
    setMemoryFacts,
    enqueueMemoryFact,
    acceptMemoryFact,
    rejectMemoryFact,
    editMemoryFact,
  }
}

'use client'

import { useState, useCallback } from 'react'
import type { MemoryFact } from '@/types/agent'

export function useMemoryFacts(
  addToolOutput: (args: { tool: never; toolCallId: string; output: unknown }) => void,
) {
  const [memoryFacts, setMemoryFacts] = useState<MemoryFact[]>([])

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
      if (!fact) return false

      setMemoryFacts((prev) =>
        prev.map((f) => (f.id === factId ? { ...f, isSaving: true, error: undefined } : f)),
      )

      try {
        addToolOutput({
          tool: 'saveMemoryFact' as never,
          toolCallId: fact.id,
          output: { saved: true, category: fact.category, key: fact.key, value: fact.value },
        })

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
    [memoryFacts, addToolOutput],
  )

  const rejectMemoryFact = useCallback(
    async (factId: string): Promise<boolean> => {
      const fact = memoryFacts.find((f) => f.id === factId)
      if (!fact) return false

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

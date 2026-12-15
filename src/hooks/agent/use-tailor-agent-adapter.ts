'use client'

import { useMemo } from 'react'
import { updateAgentResumeSummary, saveAgentMemoryFact } from '@/app/actions/agent-actions'
import { formatSnapshotAsText, parseTailoredStream } from '@/lib/ai/tailor-prompt'
import type { WorkbenchAgentAdapter } from '@/types/agent'

export function useTailorAgentAdapter(
  resumeId: string,
  streamText: string,
  locale: 'ar' | 'en',
  onUpdate: (text: string) => void,
): WorkbenchAgentAdapter {
  return useMemo(() => {
    const summary = parseTailoredStream(streamText).summary
    return {
      getCurrentSnapshot: (path) => (path === 'summary' ? summary : undefined),
      applyMutation: async (path, value, toolName) => {
        if (toolName !== 'tailorResumeSection' || path !== 'summary') {
          throw new Error('Only the resume summary can be updated here')
        }
        const bullets = parseTailoredStream(streamText).rawBullets
        onUpdate(bullets ? `### SUMMARY\n${value}\n\n### BULLETS\n${bullets}` : value)
        try {
          const result = await updateAgentResumeSummary(resumeId, value, summary)
          if (!result.success) throw new Error(result.error)
          onUpdate(formatSnapshotAsText(result.summary, result.snapshot))
          return { rollback: () => onUpdate(streamText) }
        } catch (error) {
          onUpdate(streamText)
          throw error
        }
      },
      saveMemoryFact: async (fact) => {
        const result = await saveAgentMemoryFact(locale, {
          id: fact.id,
          category: fact.category,
          key: fact.key,
          value: fact.value,
          createdAt: fact.createdAt,
          sourceMessageId: fact.sourceMessageId,
        })
        if (!result.success) throw new Error(result.error)
      },
    }
  }, [resumeId, streamText, locale, onUpdate])
}

'use client'

import { useMemo } from 'react'
import type { ApplicationWithRelations } from '@/lib/db/applications'
import type { WorkbenchAgentAdapter } from '@/types/agent'
import { moveAgentApplication, saveAgentMemoryFact } from '@/app/actions/agent-actions'
import { ApplicationStatusEnum } from '@/lib/validations/application'

export function useTrackerAgentAdapter(
  cards: ApplicationWithRelations[],
  selectedId: string | undefined,
  locale: 'ar' | 'en',
  onUpdate: (card: ApplicationWithRelations) => void,
): WorkbenchAgentAdapter {
  return useMemo(
    () => ({
      getCurrentSnapshot: (path) => {
        const card = cards.find(
          (item) => path === `application:${item.id}` && item.id === selectedId,
        )
        return card?.status
      },
      applyMutation: async (path, value, toolName) => {
        if (toolName !== 'updateApplicationStage')
          throw new Error('This tool is not supported in the tracker')
        const card = cards.find(
          (item) => path === `application:${item.id}` && item.id === selectedId,
        )
        if (!card) throw new Error('Select the matching application first')
        const status = ApplicationStatusEnum.safeParse(value)
        if (!status.success) throw new Error('Invalid application stage')
        onUpdate({ ...card, status: status.data })
        try {
          const result = await moveAgentApplication(card.id, status.data)
          if (!result.success) throw new Error(result.error)
          onUpdate(result.application)
          return { rollback: () => onUpdate(card) }
        } catch (error) {
          onUpdate(card)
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
    }),
    [cards, selectedId, locale, onUpdate],
  )
}

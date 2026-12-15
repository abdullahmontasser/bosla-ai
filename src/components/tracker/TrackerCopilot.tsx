'use client'

import { useMemo, useState } from 'react'
import { AgentCopilotDrawer } from '@/components/ui/agent-copilot-drawer'
import { useTrackerAgentAdapter } from '@/hooks/agent/use-tracker-agent-adapter'
import type { ApplicationWithRelations } from '@/lib/db/applications'
import type { AgentContextPayload } from '@/types/agent'

interface TrackerCopilotProps {
  cards: ApplicationWithRelations[]
  locale: 'ar' | 'en'
  userId: string
  onUpdate: (card: ApplicationWithRelations) => void
}

export function TrackerCopilot({ cards, locale, userId, onUpdate }: TrackerCopilotProps) {
  const [selectedId, setSelectedId] = useState('')
  const selected = cards.find((card) => card.id === selectedId)
  const adapter = useTrackerAgentAdapter(cards, selected?.id, locale, onUpdate)
  const context = useMemo<AgentContextPayload>(
    () => ({
      page: 'tracker',
      locale,
      entityId: selected?.id,
      activeJobId: selected?.jobPostingId,
    }),
    [locale, selected?.id, selected?.jobPostingId],
  )

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm">
        {locale === 'ar' ? 'التقديم النشط' : 'Active application'}
        <select
          className="rounded border border-border bg-background px-2 py-1"
          value={selected?.id ?? ''}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          <option value="">{locale === 'ar' ? 'اختر تقديمًا' : 'Select application'}</option>
          {cards.map((card) => (
            <option key={card.id} value={card.id}>
              {card.jobPosting.title} · {card.jobPosting.companyName}
            </option>
          ))}
        </select>
      </label>
      <AgentCopilotDrawer.Root
        key={selected?.id ?? 'root'}
        context={context}
        adapter={adapter}
        userId={userId}
      >
        <AgentCopilotDrawer.Trigger />
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Header />
          <AgentCopilotDrawer.Body />
          <AgentCopilotDrawer.Footer />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>
    </div>
  )
}

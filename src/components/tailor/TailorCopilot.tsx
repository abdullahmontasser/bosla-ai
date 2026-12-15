'use client'

import { useMemo } from 'react'
import { AgentCopilotDrawer } from '@/components/ui/agent-copilot-drawer'
import { useTailorAgentAdapter } from '@/hooks/agent/use-tailor-agent-adapter'
import type { AgentContextPayload } from '@/types/agent'

interface TailorCopilotProps {
  resumeId: string
  streamText: string
  locale: 'ar' | 'en'
  onUpdate: (text: string) => void
  userId?: string
}

export function TailorCopilot({
  resumeId,
  streamText,
  locale,
  onUpdate,
  userId,
}: TailorCopilotProps) {
  const adapter = useTailorAgentAdapter(resumeId, streamText, locale, onUpdate)
  const context = useMemo<AgentContextPayload>(
    () => ({
      page: 'tailor',
      locale,
      entityId: resumeId,
    }),
    [locale, resumeId],
  )

  return (
    <AgentCopilotDrawer.Root key={resumeId} context={context} adapter={adapter} userId={userId}>
      <AgentCopilotDrawer.Trigger />
      <AgentCopilotDrawer.Content>
        <AgentCopilotDrawer.Header />
        <AgentCopilotDrawer.Body />
        <AgentCopilotDrawer.Footer />
      </AgentCopilotDrawer.Content>
    </AgentCopilotDrawer.Root>
  )
}

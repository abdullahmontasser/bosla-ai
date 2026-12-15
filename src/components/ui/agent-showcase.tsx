'use client'

import { AgentCopilotDrawer } from './agent-copilot-drawer'
import { useAgentShowcase } from '@/hooks/agent/use-agent-showcase'

export function AgentShowcase({ locale }: { locale: 'ar' | 'en' }) {
  const { chat, summary, propose } = useAgentShowcase(locale)
  const ar = locale === 'ar'

  return (
    <section className="space-y-4 border-t border-border-hairline pt-6">
      <h2 className="text-lg font-semibold">
        {ar ? 'تجربة مكونات المساعد' : 'Agent component showcase'}
      </h2>
      <p className="text-sm text-muted-foreground">
        {ar
          ? 'بيانات تجريبية محلية تتغير أثناء هذه الجلسة فقط.'
          : 'Local sample data for this session only.'}
      </p>
      <p className="text-sm">
        <bdi>{summary}</bdi>
      </p>
      <AgentCopilotDrawer.Root context={{ page: 'workspace', locale }} chat={chat}>
        <div className="flex flex-wrap items-center gap-3">
          <AgentCopilotDrawer.Trigger />
          <button
            type="button"
            className="rounded border border-border px-3 py-1 text-sm"
            onClick={() => propose('edit')}
          >
            {ar ? 'اقتراح تعديل' : 'Propose edit'}
          </button>
          <button
            type="button"
            className="rounded border border-border px-3 py-1 text-sm"
            onClick={() => propose('fact')}
          >
            {ar ? 'اقتراح معلومة' : 'Propose fact'}
          </button>
        </div>
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Header />
          <AgentCopilotDrawer.Body />
          <AgentCopilotDrawer.Footer />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>
    </section>
  )
}

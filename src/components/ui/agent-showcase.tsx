'use client'

import { Description } from '@radix-ui/react-dialog'
import { AgentCopilotDrawer } from './agent-copilot-drawer'
import { Button } from './button'
import { useAgentShowcase } from '@/hooks/agent/use-agent-showcase'

export function AgentShowcase({ locale }: { locale: 'ar' | 'en' }) {
  const { chat, summary, propose, scenarios, open, setOpen, reset } = useAgentShowcase(locale)
  const ar = locale === 'ar'
  const note = ar
    ? 'التجربة على بيانات محلية فقط. اختَر حالة لفتح المساعد.'
    : 'Choose a scenario to open Copilot with local sample data.'
  return (
    <section id="agent" className="scroll-mt-20 space-y-4 border-t border-border-hairline pt-8">
      <h2 className="text-2xl font-semibold">{ar ? 'تجربة المساعد' : 'Copilot scenarios'}</h2>
      <p className="text-sm text-muted-foreground">{note}</p>
      <p className="text-sm" aria-live="polite">
        {ar ? 'الملخص الحالي' : 'Current summary'} · <bdi>{summary}</bdi>
      </p>
      <AgentCopilotDrawer.Root
        context={{ page: 'workspace', locale, entityId: 'design-system' }}
        chat={chat}
        open={open}
        onOpenChange={setOpen}
      >
        <div className="flex flex-wrap items-center gap-2">
          <AgentCopilotDrawer.Trigger />
          {(Object.keys(scenarios) as (keyof typeof scenarios)[]).map((key) => (
            <Button
              key={key}
              variant="outline"
              size="sm"
              data-scenario={key}
              onClick={() => propose(key)}
            >
              {scenarios[key]}
            </Button>
          ))}
          <Button variant="secondary" size="sm" onClick={reset}>
            {ar ? 'إعادة ضبط' : 'Reset'}
          </Button>
        </div>
        <AgentCopilotDrawer.Content>
          <Description className="sr-only">{note}</Description>
          <AgentCopilotDrawer.Header />
          <AgentCopilotDrawer.Body className="[&_[data-testid=agent-tool-step-badge]]:flex-wrap" />
          <AgentCopilotDrawer.Footer />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>
    </section>
  )
}

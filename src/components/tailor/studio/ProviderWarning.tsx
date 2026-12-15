import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { useStudioTransport } from '@/hooks/tailor/useStudioTransport'

export function ProviderWarning({
  lang,
  t,
}: {
  lang: string
  t: ReturnType<typeof useStudioTransport>['t']
}) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-[8px] border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-700 dark:text-amber-300"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>
          {t.missingProviderWarning ||
            'No active AI provider configured. Generation is disabled until you configure a provider in settings.'}
        </span>
      </div>
      <Button
        asChild
        size="sm"
        variant="outline"
        className="h-7 gap-1 rounded-[5px] text-xs px-2.5 border-amber-500/40 text-amber-800 dark:text-amber-200"
      >
        <Link href={`/${lang}/settings/providers`}>
          <span>{t.goToSettings || 'Configure Provider'}</span>
          <ArrowUpRight className="size-3" />
        </Link>
      </Button>
    </div>
  )
}

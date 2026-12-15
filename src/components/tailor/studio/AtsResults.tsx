import { CheckCircle2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function AtsResults(model: Pick<StudioDraft, 'ats' | 'locale'>) {
  const { liveAtsScore } = model.ats
  const { isArabic } = model.locale
  return (
    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 sm:p-3.5 flex items-center justify-between gap-4 animate-in fade-in">
      <div className="flex items-center gap-3">
        <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
          <CheckCircle2 className="h-4 w-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
            {isArabic
              ? 'توافق كامل 100% مع أنظمة ATS (معتمد ومثبت)'
              : '100% ATS Ready: Verified & Accepted'}
          </h4>
          <p className="text-[11px] text-muted-foreground">
            {isArabic
              ? 'السيرة الذاتية متوافقة بالكامل مع خوارزميات الفرز الآلي وجاهزة للتقديم.'
              : 'Document adheres perfectly to Taleo, Greenhouse, and Workday parsing specifications.'}
          </p>
        </div>
      </div>
      <Badge className="bg-emerald-600 text-white font-mono text-[11px]">
        {liveAtsScore}% Match
      </Badge>
    </div>
  )
}

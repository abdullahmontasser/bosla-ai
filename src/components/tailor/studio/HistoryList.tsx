import { ArrowRight, Building2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function HistoryList(model: Pick<StudioDraft, 'history' | 'locale'>) {
  const { paginatedHistory, handleSelectHistoryRole } = model.history
  const { isArabic } = model.locale
  return (
    <div className="space-y-2.5">
      {paginatedHistory.map((item) => (
        <div
          key={item.id}
          onClick={() => handleSelectHistoryRole(item)}
          className="rounded-lg border border-border/70 bg-card/60 hover:bg-muted/40 hover:border-primary/50 p-3 space-y-2 transition-all group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h4
                className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate"
                title={item.jobTitle}
              >
                {item.jobTitle}
              </h4>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 truncate mt-0.5">
                <Building2 className="h-3 w-3 shrink-0 text-muted-foreground/70" />
                <span>{item.companyName}</span>
              </p>
            </div>
            {item.atsScore != null && (
              <Badge
                variant="outline"
                className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10 shrink-0"
              >
                {item.atsScore}% ATS
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[11px]">
            <span className="text-[10px] text-muted-foreground font-mono">
              {item.createdAt.slice(0, 10)}
            </span>
            <span className="text-xs font-medium text-primary group-hover:underline flex items-center gap-1">
              <span>{isArabic ? 'فتح السيرة والتفاصيل' : 'Open Tailored Resume'}</span>
              <ArrowRight className="h-3 w-3 rtl:rotate-180" />
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

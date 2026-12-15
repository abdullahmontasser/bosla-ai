import { Check, Copy, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ConnectionNote(model: Pick<StudioDraft, 'outreach' | 'locale'>) {
  const { copiedOutreachKey, handleCopyOutreach, connectionNote } = model.outreach
  const { isArabic } = model.locale
  return (
    <div className="rounded-xl border border-border/70 bg-card p-3.5 flex flex-col justify-between space-y-3 shadow-xs">
      <div className="space-y-2">
        <div className="flex items-center justify-between border-b border-border/50 pb-2">
          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            {isArabic ? 'ملاحظة طلب التواصل' : 'LinkedIn Connection Note'}
          </span>
          <Badge
            variant="outline"
            className={`text-[9px] font-mono px-1.5 py-0 ${
              connectionNote.length <= 300
                ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                : 'text-amber-600 border-amber-500/30'
            }`}
          >
            {connectionNote.length} / 300 chars
          </Badge>
        </div>
        <div className="max-h-36 overflow-y-auto scrollbar-thin rounded-lg border border-border/40 bg-muted/20 p-2.5">
          <p className="text-[11px] leading-relaxed text-muted-foreground font-mono select-all">
            &ldquo;{connectionNote}&rdquo;
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => handleCopyOutreach('note', connectionNote)}
        className="w-full h-7 text-xs gap-1.5 cursor-pointer font-medium"
        variant={copiedOutreachKey === 'note' ? 'default' : 'outline'}
      >
        {copiedOutreachKey === 'note' ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" />
            <span>{isArabic ? 'تم النسخ!' : 'Copied!'}</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>{isArabic ? 'نسخ الملاحظة' : 'Copy Connection Note'}</span>
          </>
        )}
      </Button>
    </div>
  )
}

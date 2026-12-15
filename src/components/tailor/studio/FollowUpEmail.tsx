import { Check, Clock, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function FollowUpEmail(model: Pick<StudioDraft, 'outreach' | 'locale'>) {
  const { copiedOutreachKey, handleCopyOutreach, emailSubject, emailBody } = model.outreach
  const { isArabic } = model.locale
  return (
    <div className="rounded-xl border border-border/70 bg-card p-3.5 flex flex-col justify-between space-y-3 shadow-xs">
      <div className="space-y-2">
        <div className="flex items-center justify-between border-b border-border/50 pb-2">
          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            {isArabic ? 'بريد المتابعة (بعد 72 ساعة)' : '72h Follow-Up Email'}
          </span>
          <Badge
            variant="outline"
            className="text-[9px] font-mono text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5 px-1.5 py-0"
          >
            Post-Apply
          </Badge>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono truncate pb-1">
          Subject: <span className="text-foreground font-semibold">{emailSubject}</span>
        </div>
        <div className="max-h-48 overflow-y-auto scrollbar-thin rounded-lg border border-border/40 bg-muted/20 p-2.5">
          <p className="text-[11px] leading-relaxed text-muted-foreground font-mono whitespace-pre-line select-all">
            {emailBody}
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => handleCopyOutreach('email', `Subject: ${emailSubject}\n\n${emailBody}`)}
        className="w-full h-7 text-xs gap-1.5 cursor-pointer font-medium"
        variant={copiedOutreachKey === 'email' ? 'default' : 'outline'}
      >
        {copiedOutreachKey === 'email' ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" />
            <span>{isArabic ? 'تم النسخ!' : 'Copied!'}</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>{isArabic ? 'نسخ بريد المتابعة' : 'Copy Follow-Up Email'}</span>
          </>
        )}
      </Button>
    </div>
  )
}

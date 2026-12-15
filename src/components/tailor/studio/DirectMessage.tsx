import { Check, Copy, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function DirectMessage(model: Pick<StudioDraft, 'outreach' | 'locale'>) {
  const { copiedOutreachKey, handleCopyOutreach, inMailBody, inMailSubject } = model.outreach
  const { isArabic } = model.locale
  return (
    <div className="rounded-xl border border-border/70 bg-card p-3.5 flex flex-col justify-between space-y-3 shadow-xs">
      <div className="space-y-2">
        <div className="flex items-center justify-between border-b border-border/50 pb-2">
          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-primary" />
            {isArabic ? 'رسالة InMail المباشرة' : 'Hiring Lead InMail Pitch'}
          </span>
          <Badge
            variant="outline"
            className="text-[9px] font-mono text-primary border-primary/30 bg-primary/5 px-1.5 py-0"
          >
            High Impact
          </Badge>
        </div>
        <div className="text-[10px] text-muted-foreground font-mono truncate pb-1">
          Subject: <span className="text-foreground font-semibold">{inMailSubject}</span>
        </div>
        <div className="max-h-48 overflow-y-auto scrollbar-thin rounded-lg border border-border/40 bg-muted/20 p-2.5">
          <p className="text-[11px] leading-relaxed text-muted-foreground font-mono whitespace-pre-line select-all">
            {inMailBody}
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => handleCopyOutreach('inmail', `Subject: ${inMailSubject}\n\n${inMailBody}`)}
        className="w-full h-7 text-xs gap-1.5 cursor-pointer font-medium"
        variant={copiedOutreachKey === 'inmail' ? 'default' : 'outline'}
      >
        {copiedOutreachKey === 'inmail' ? (
          <>
            <Check className="h-3 w-3 text-emerald-400" />
            <span>{isArabic ? 'تم النسخ!' : 'Copied!'}</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>{isArabic ? 'نسخ رسالة InMail' : 'Copy InMail Pitch'}</span>
          </>
        )}
      </Button>
    </div>
  )
}

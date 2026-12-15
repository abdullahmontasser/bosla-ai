import { Check } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function OutreachTone(model: Pick<StudioDraft, 'outreach' | 'locale'>) {
  const { outreachTone, setOutreachTone } = model.outreach
  const { isArabic } = model.locale
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-foreground">
            {isArabic
              ? 'رسائل مسؤولي التوظيف والمتابعة (LinkedIn InMail)'
              : 'Recruiter Outreach & InMail Strategy'}
          </h3>
          <span
            data-testid="outreach-status-badge"
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
          >
            <Check className="h-3 w-3 stroke-[3]" />
            <span>{isArabic ? '3 رسائل جاهزة' : '3 Pitches Ready'}</span>
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          {isArabic
            ? 'رسائل موجهة ومختصرة للوصول لمديري التوظيف مباشرة وتخطي فلاتر التقديم التقليدية.'
            : 'Personalized high-impact pitches tailored for hiring managers and recruiters to bypass gatekeepers.'}
        </p>
      </div>

      <div className="flex items-center rounded-lg border border-border/70 p-0.5 bg-muted/30">
        <button
          type="button"
          onClick={() => setOutreachTone('PROFESSIONAL')}
          className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
            outreachTone === 'PROFESSIONAL'
              ? 'bg-card text-foreground shadow-xs font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isArabic ? 'مهني واحترافي' : 'Professional'}
        </button>
        <button
          type="button"
          onClick={() => setOutreachTone('CONVERSATIONAL')}
          className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
            outreachTone === 'CONVERSATIONAL'
              ? 'bg-card text-foreground shadow-xs font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isArabic ? 'ودي وتفاعلي' : 'Conversational'}
        </button>
        <button
          type="button"
          onClick={() => setOutreachTone('DIRECT')}
          className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
            outreachTone === 'DIRECT'
              ? 'bg-card text-foreground shadow-xs font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isArabic ? 'مباشر وقصير' : 'Direct'}
        </button>
      </div>
    </div>
  )
}

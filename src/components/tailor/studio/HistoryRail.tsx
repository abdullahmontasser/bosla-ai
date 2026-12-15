import { ChevronRight, ChevronLeft, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { HistoryList } from './HistoryList'
export function HistoryRail(model: Pick<StudioDraft, 'history' | 'brief' | 'locale'>) {
  const { historyLoading, historyPage, setHistoryPage, deduplicatedHistory, totalHistoryPages } =
    model.history
  const { onJobTitleChange, onCompanyNameChange, onRawJobDescriptionChange } = model.brief
  const { t, isArabic } = model.locale
  const SAMPLE_JOB_PRESET = {
    jobTitle: 'Senior Full Stack Engineer (AI Integration)',
    companyName: 'Anthropic Labs Partner',
    rawJobDescription: `We are seeking a Senior Full Stack Engineer with extensive experience in Next.js App Router, TypeScript, and PostgreSQL.
Key Responsibilities:
- Design and implement AI response streaming pipelines with Vercel AI SDK.
- Architect bilingual user interfaces using Tailwind CSS and Radix UI.
- Optimize relational schemas with Prisma ORM and ensure high throughput.
Requirements:
- 5+ years building full stack web applications.
- Strong proficiency in TypeScript, React, and PostgreSQL.`,
  }

  return (
    <div className="md:col-span-5 md:border-s md:border-border/60 md:ps-6 space-y-5">
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {isArabic ? 'أحدث الوظائف المخصصة' : 'Recent Tailored Roles'}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {isArabic ? 'سجل الوظائف المخصصة بدون تكرار' : 'Deduplicated past tailored roles'}
              </p>
            </div>
          </div>
          {deduplicatedHistory.length > 0 && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-mono">
              {deduplicatedHistory.length}
            </Badge>
          )}
        </div>

        {historyLoading ? (
          <div className="py-8 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
            <div className="size-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <span>{isArabic ? 'جاري تحميل السجل...' : 'Loading past roles...'}</span>
          </div>
        ) : deduplicatedHistory.length === 0 ? (
          <div className="py-8 text-center space-y-2.5 rounded-lg border border-dashed border-border/70 p-4">
            <Clock className="h-6 w-6 mx-auto text-muted-foreground/40" />
            <p className="text-xs font-medium text-foreground">
              {isArabic
                ? 'لا توجد وظائف سابقة حتى الآن. يمكنك تجربة دور افتراضي بنقرة واحدة.'
                : 'No tailored job history yet. Load a sample brief to test tailoring immediately.'}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onJobTitleChange(SAMPLE_JOB_PRESET.jobTitle)
                onCompanyNameChange(SAMPLE_JOB_PRESET.companyName)
                onRawJobDescriptionChange(SAMPLE_JOB_PRESET.rawJobDescription)
              }}
              className="text-xs cursor-pointer"
            >
              {isArabic ? 'تحميل دور افتراضي' : 'Load Sample Preset'}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <HistoryList history={model.history} locale={model.locale} />

            {totalHistoryPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                  disabled={historyPage === 1}
                  className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-0.5"
                >
                  <ChevronLeft className="rtl:rotate-180 h-3 w-3" />
                  <span>{isArabic ? 'السابق' : 'Prev'}</span>
                </button>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {historyPage} / {totalHistoryPages}
                </span>
                <button
                  type="button"
                  onClick={() => setHistoryPage((p) => Math.min(totalHistoryPages, p + 1))}
                  disabled={historyPage === totalHistoryPages}
                  className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-0.5"
                >
                  <span>{isArabic ? 'التالي' : 'Next'}</span>
                  <ChevronRight className="rtl:rotate-180 h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <span className="sr-only">
        {t.previewPanelTitle || (isArabic ? 'مخرجات التخصيص الفوري' : 'Live Tailoring Output')}
      </span>
    </div>
  )
}

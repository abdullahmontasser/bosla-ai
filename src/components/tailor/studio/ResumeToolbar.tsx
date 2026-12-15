import { PdfError } from './PdfError'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { ResumeActions } from './ResumeActions'
export function ResumeToolbar(
  model: Pick<
    StudioDraft,
    'feedback' | 'ats' | 'locale' | 'suggestions' | 'pdf' | 'navigation' | 'brief'
  >,
) {
  const { appliedFixesCount, activeFixMessage } = model.feedback
  const { liveAtsScore, isRecalculatingAts } = model.ats
  const { isArabic } = model.locale
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/60">
      <div className="flex items-center gap-3.5">
        <div
          className="relative flex items-center justify-center h-10 w-10 rounded-full border border-primary/40 bg-primary/10"
          aria-live="polite"
          aria-atomic="true"
          aria-label={
            isArabic
              ? `نسبة توافق ATS الحالية: ${liveAtsScore}%`
              : `Current ATS Match Score: ${liveAtsScore}%`
          }
        >
          <span className="text-xs font-bold font-mono text-primary">{liveAtsScore}%</span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-foreground">
              {isArabic ? 'مؤشر التوافق الحي مع أنظمة التوظيف (ATS)' : 'Live Dynamic ATS Score'}
            </h3>
            {isRecalculatingAts ? (
              <Badge
                variant="outline"
                className="text-[10px] text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10 animate-pulse"
              >
                {isArabic ? 'جاري إعادة الحساب...' : 'Recalculating...'}
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10 text-[10px]"
              >
                {isArabic ? 'مكتمل ومحفوظ' : 'Completed & Saved'}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {appliedFixesCount > 0
              ? isArabic
                ? `تم تطبيق ${appliedFixesCount} تحسينات ذكية بالذكاء الاصطناعي!`
                : `Applied ${appliedFixesCount} AI in-context optimizations!`
              : isArabic
                ? 'تعديل النصوص أو قبول المقترحات يعيد احتساب نسبة التوافق في الوقت الفعلي.'
                : 'Inline edits and accepted AI suggestions automatically recalculate score in real-time.'}
          </p>
        </div>
      </div>

      {activeFixMessage && (
        <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg animate-in slide-in-from-top-1">
          ✓ {activeFixMessage}
        </div>
      )}

      <PdfError step="resume" pdf={model.pdf} locale={model.locale} navigation={model.navigation} />
      <ResumeActions
        suggestions={model.suggestions}
        pdf={model.pdf}
        navigation={model.navigation}
        brief={model.brief}
        locale={model.locale}
      />
    </div>
  )
}

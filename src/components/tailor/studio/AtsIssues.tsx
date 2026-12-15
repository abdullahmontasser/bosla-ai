import { Check, ChevronLeft, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function AtsIssues(
  model: Pick<StudioDraft, 'stream' | 'skills' | 'ats' | 'navigation' | 'locale'>,
) {
  const { setIsAtsAuditAccepted } = model.stream
  const { skillGaps } = model.skills
  const { handleAcceptAllAtsFixes, unquantifiedBullets } = model.ats
  const { goToStep } = model.navigation
  const { isArabic } = model.locale
  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 sm:p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
          <AlertCircle className="h-4 w-4" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <span>
              {isArabic ? 'تنبيه تحسين التوافق (ATS)' : 'ATS Compliance Alert: Action Recommended'}
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono">
              ({skillGaps.length > 0 ? `${skillGaps.length} keywords` : ''}
              {skillGaps.length > 0 && unquantifiedBullets.length > 0 ? ' • ' : ''}
              {unquantifiedBullets.length > 0 ? `${unquantifiedBullets.length} unquantified` : ''})
            </span>
          </h4>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            {isArabic
              ? `تم رصد ${skillGaps.length > 0 ? `${skillGaps.length} مهارات ناقصة من متطلبات الوظيفة (${skillGaps.slice(0, 3).join(', ')})` : ''}${skillGaps.length > 0 && unquantifiedBullets.length > 0 ? ' و ' : ''}${unquantifiedBullets.length > 0 ? `${unquantifiedBullets.length} نقاط بدون أرقام قياسية (Google XYZ)` : ''}. يمكنك اعتماد التحسينات مباشرة أو العودة للتعديل.`
              : `Detected ${skillGaps.length > 0 ? `${skillGaps.length} missing required job keywords (${skillGaps.slice(0, 3).join(', ')})` : ''}${skillGaps.length > 0 && unquantifiedBullets.length > 0 ? ' and ' : ''}${unquantifiedBullets.length > 0 ? `${unquantifiedBullets.length} bullet points lacking measurable Google XYZ metrics` : ''}. You can accept all fixes directly or edit.`}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button
          type="button"
          size="sm"
          onClick={handleAcceptAllAtsFixes}
          className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer shadow-xs"
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
          <span>{isArabic ? 'قبول واعتماد الكل (98%)' : 'Accept & Apply All'}</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => goToStep('resume')}
          className="gap-1.5 border-border/80 text-xs font-semibold cursor-pointer"
        >
          <ChevronLeft className="rtl:rotate-180 h-3.5 w-3.5" />
          <span>{isArabic ? 'تعديل بالسيرة الحية' : 'Edit in Living Resume'}</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setIsAtsAuditAccepted(true)
            goToStep('outreach')
          }}
          className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <span>{isArabic ? 'تخطي للمراسلات' : 'Proceed to Outreach'}</span>
        </Button>
      </div>
    </div>
  )
}

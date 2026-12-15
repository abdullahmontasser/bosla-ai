import { Sparkles, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { BriefFields } from './BriefFields'
import { DuplicateWarning } from './DuplicateWarning'
import { HistoryRail } from './HistoryRail'
export function IntakeStep(
  model: Pick<StudioDraft, 'navigation' | 'history' | 'brief' | 'locale'>,
) {
  const { currentStep, animationClass } = model.navigation
  const { pendingHistoryItem, setPendingHistoryItem, applyHistoryItem, handleStartGeneration } =
    model.history
  const { status, errorMessage, hasProfile = true, language } = model.brief
  const { isArabic } = model.locale
  return (
    <div
      key="intake"
      className={
        currentStep === 'intake'
          ? `grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start ${animationClass}`
          : 'hidden'
      }
    >
      <div className="md:col-span-7 space-y-5">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div>
              <h2 className="text-base font-bold text-foreground">
                {isArabic ? 'بيانات الوظيفة المستهدفة' : 'Target Job Posting'}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isArabic
                  ? 'أدخل بيانات الدور الوظيفي أو اختر من السجل الجانبي للمعايرة الفورية.'
                  : 'Specify target job requirements or pick from history to tailor your resume.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {isArabic ? 'مخرجات التخصيص' : 'Target Lang:'}
              </span>
              <Badge
                variant="outline"
                className="text-[11px] font-mono border-primary/30 text-primary w-fit"
              >
                {language === 'AR' ? 'العربية' : 'English CV'}
              </Badge>
            </div>
          </div>

          {pendingHistoryItem && (
            <div
              role="alert"
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200 space-y-2 animate-in slide-in-from-top-1"
            >
              <p className="font-semibold">
                {isArabic
                  ? `استبدال بيانات الوظيفة الحالية بوظيفة: "${pendingHistoryItem.jobTitle}" لدى ${pendingHistoryItem.companyName}؟`
                  : `Replace current job brief with "${pendingHistoryItem.jobTitle}" at ${pendingHistoryItem.companyName}?`}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => applyHistoryItem(pendingHistoryItem)}
                  className="h-7 text-xs px-2.5 cursor-pointer"
                >
                  {isArabic ? 'تأكيد واستبدال' : 'Confirm & Replace'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPendingHistoryItem(null)}
                  className="h-7 text-xs px-2.5 cursor-pointer"
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </Button>
              </div>
            </div>
          )}

          <BriefFields brief={model.brief} locale={model.locale} />

          <DuplicateWarning history={model.history} brief={model.brief} locale={model.locale} />

          {currentStep === 'intake' && status === 'FAILED' && errorMessage && (
            <p role="alert" className="text-destructive">
              {errorMessage}
            </p>
          )}
          <div className="flex justify-end pt-2">
            <Button
              type="button"
              size="lg"
              onClick={handleStartGeneration}
              disabled={!hasProfile || status === 'GENERATING'}
              className="gap-2 px-6 text-xs sm:text-sm font-semibold cursor-pointer shadow-sm bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isArabic ? 'تخصيص السيرة الذاتية الآن' : 'Generate Tailored Resume'}</span>
              <ArrowRight className="rtl:rotate-180 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <HistoryRail history={model.history} brief={model.brief} locale={model.locale} />
    </div>
  )
}

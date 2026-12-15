import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { StepNavigation } from './StepNavigation'
export function StepHeader(model: Pick<StudioDraft, 'navigation' | 'brief' | 'locale'>) {
  const { currentStep, steps, currentStepIdx } = model.navigation
  const { language } = model.brief
  const { isArabic } = model.locale
  return (
    <div className="space-y-4 border-b border-border/70 pb-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              {isArabic
                ? `المرحلة 0${currentStepIdx + 1} / 0${steps.length}`
                : `PHASE 0${currentStepIdx + 1} OF 0${steps.length}`}
            </span>
            <span className="text-border/60">·</span>
            <span className="text-xs font-medium text-muted-foreground">
              {steps[currentStepIdx]?.label}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground mt-1">
            {currentStep === 'intake' &&
              (isArabic ? 'بيانات الوظيفة المستهدفة' : 'Target Job Posting')}
            {currentStep === 'calibrating' &&
              (isArabic
                ? 'معايرة الذكاء الاصطناعي وأنظمة ATS في الوقت الفعلي'
                : 'Real-Time ATS Calibration')}
            {currentStep === 'resume' && (isArabic ? 'السيرة المخصصة' : 'Living Resume Canvas')}
            {currentStep === 'ats' &&
              (isArabic ? 'تدقيق الكلمات (ATS)' : 'ATS Keyword Audit & Skills Gap Analysis')}
            {currentStep === 'outreach' &&
              (isArabic
                ? 'رسائل مسؤولي التوظيف والمتابعة'
                : 'Recruiter Outreach & InMail Strategy')}
            {currentStep === 'export' &&
              (isArabic
                ? 'اختر من بين 15 قالباً معتمداً لأنظمة ATS'
                : 'Choose from 15 ATS-Proven Vector Templates')}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {isArabic ? 'مخرجات التخصيص:' : 'Target Lang:'}
          </span>
          <Badge
            variant="outline"
            className="text-[11px] font-mono border-primary/30 text-primary w-fit"
          >
            {language === 'AR' ? 'العربية' : 'English CV'}
          </Badge>
        </div>
      </div>

      <div className="h-1 w-full bg-muted/40 rounded-full overflow-hidden relative">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${((currentStepIdx + 1) / steps.length) * 100}%` }}
        />
      </div>

      <StepNavigation navigation={model.navigation} />
    </div>
  )
}

import { ChevronRight, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { AtsIssues } from './AtsIssues'
import { AtsResults } from './AtsResults'
import { AtsContentChecks } from './AtsContentChecks'
import { AtsFormatChecks } from './AtsFormatChecks'
export function AtsStep(
  model: Pick<StudioDraft, 'ats' | 'navigation' | 'locale' | 'stream' | 'skills'>,
) {
  const { liveAtsScore, hasAtsIssues } = model.ats
  const { currentStep, goToStep, animationClass } = model.navigation
  const { isArabic } = model.locale
  return (
    <div key="ats" className={currentStep === 'ats' ? `space-y-4 ${animationClass}` : 'hidden'}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-foreground">
              {isArabic
                ? 'تدقيق مطابقة أنظمة التوظيف الآلية (ATS)'
                : 'ATS Compliance & Keyword Verification'}
            </h3>
            <Badge
              variant="outline"
              className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
            >
              {liveAtsScore}% ATS Score
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isArabic
              ? 'فحوصات معمارية مبسطة ودقيقة لضمان اجتياز خوارزميات Taleo و Greenhouse و Workday.'
              : 'Streamlined verification checks guaranteed to pass Workday, Greenhouse, and Taleo parsers.'}
          </p>
        </div>
      </div>

      <div data-testid="ats-workbench" className="space-y-4">
        {hasAtsIssues ? (
          <AtsIssues
            stream={model.stream}
            skills={model.skills}
            ats={model.ats}
            navigation={model.navigation}
            locale={model.locale}
          />
        ) : (
          <AtsResults ats={model.ats} locale={model.locale} />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <AtsContentChecks
            stream={model.stream}
            skills={model.skills}
            ats={model.ats}
            locale={model.locale}
          />

          <AtsFormatChecks locale={model.locale} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-border/70">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => goToStep('resume')}
          className="gap-2 text-xs font-semibold cursor-pointer border-border/80"
        >
          <ChevronLeft className="rtl:rotate-180 h-4 w-4" />
          <span>{isArabic ? 'العودة للسيرة المخصصة' : 'Back to Living Resume'}</span>
        </Button>

        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span>Phase 04 of 06</span>
          <span>·</span>
          <span className="text-foreground font-semibold">ATS Keyword Match & Verification</span>
        </div>

        <Button
          type="button"
          size="lg"
          onClick={() => goToStep('outreach')}
          className="gap-2 px-8 text-xs sm:text-sm font-semibold cursor-pointer shadow-sm bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <span>{isArabic ? 'التالي: رسائل مسؤولي التوظيف' : 'Next: Recruiter Outreach'}</span>
          <ChevronRight className="rtl:rotate-180 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

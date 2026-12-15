import { ChevronRight, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { OutreachTone } from './OutreachTone'
import { ConnectionNote } from './ConnectionNote'
import { DirectMessage } from './DirectMessage'
import { FollowUpEmail } from './FollowUpEmail'
export function OutreachStep(
  model: Pick<StudioDraft, 'navigation' | 'locale' | 'outreach' | 'brief'>,
) {
  const { currentStep, goToStep, animationClass } = model.navigation
  const { isArabic } = model.locale
  return (
    <div
      key="outreach"
      className={currentStep === 'outreach' ? `space-y-4 ${animationClass}` : 'hidden'}
    >
      <OutreachTone outreach={model.outreach} locale={model.locale} />

      <div data-testid="outreach-accordion" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <ConnectionNote outreach={model.outreach} locale={model.locale} />

          <DirectMessage outreach={model.outreach} locale={model.locale} />

          <FollowUpEmail outreach={model.outreach} locale={model.locale} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-border/70">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => goToStep('ats')}
          className="gap-2 text-xs font-semibold cursor-pointer border-border/80"
        >
          <ChevronLeft className="rtl:rotate-180 h-4 w-4" />
          <span>{isArabic ? 'العودة لفحص ATS' : 'Back to ATS Audit'}</span>
        </Button>

        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span>Phase 05 of 06</span>
          <span>·</span>
          <span className="text-foreground font-semibold">Recruiter Networking & InMail</span>
        </div>

        <Button
          type="button"
          size="lg"
          onClick={() => goToStep('export')}
          className="gap-2 px-8 text-xs sm:text-sm font-semibold cursor-pointer shadow-sm bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <span>{isArabic ? 'التالي: القوالب والتصدير' : 'Next: Templates & Export'}</span>
          <ChevronRight className="rtl:rotate-180 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

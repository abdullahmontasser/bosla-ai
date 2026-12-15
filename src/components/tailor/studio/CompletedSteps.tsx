import { TailorActionBar } from '@/components/tailor/TailorActionBar'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'

import { ResumeStep } from './ResumeStep'
import { AtsStep } from './AtsStep'
import { OutreachStep } from './OutreachStep'
import { ExportStep } from './ExportStep'
export function CompletedSteps(model: Omit<StudioDraft, 'history'>) {
  const {
    tailoredResumeId,
    jobTitle,
    companyName,
    hasApplication = false,
    lang,
    dict,
  } = model.brief
  const { currentStep } = model.navigation

  return (
    <div className="space-y-6" data-testid="studio-workbenches">
      <ResumeStep
        stream={model.stream}
        editor={model.editor}
        ats={model.ats}
        navigation={model.navigation}
        brief={model.brief}
        locale={model.locale}
        feedback={model.feedback}
        suggestions={model.suggestions}
        pdf={model.pdf}
        skills={model.skills}
      />

      <AtsStep
        ats={model.ats}
        navigation={model.navigation}
        locale={model.locale}
        stream={model.stream}
        skills={model.skills}
      />

      <OutreachStep
        navigation={model.navigation}
        locale={model.locale}
        outreach={model.outreach}
        brief={model.brief}
      />

      <ExportStep
        pdf={model.pdf}
        navigation={model.navigation}
        locale={model.locale}
        brief={model.brief}
        styles={model.styles}
        editor={model.editor}
        stream={model.stream}
        skills={model.skills}
      />

      {tailoredResumeId && (
        <div className={currentStep === 'export' ? 'pt-4 border-t border-border/60' : 'hidden'}>
          <TailorActionBar
            tailoredResumeId={tailoredResumeId}
            jobTitle={jobTitle}
            companyName={companyName}
            initialHasApplication={hasApplication}
            lang={lang}
            dict={dict}
          />
        </div>
      )}
    </div>
  )
}

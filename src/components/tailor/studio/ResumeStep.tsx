import { BeforeAfterComparison } from '@/components/tailor/BeforeAfterComparison'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { ResumeToolbar } from './ResumeToolbar'
import { ResumeIdentity } from './ResumeIdentity'
import { ResumeSummary } from './ResumeSummary'
import { ResumeExperience } from './ResumeExperience'
import { ResumeSkills } from './ResumeSkills'
import { ResumeBackground } from './ResumeBackground'
import { ResumeInspector } from './ResumeInspector'
import { ResumeFooter } from './ResumeFooter'
export function ResumeStep(
  model: Pick<
    StudioDraft,
    | 'stream'
    | 'editor'
    | 'ats'
    | 'navigation'
    | 'brief'
    | 'locale'
    | 'feedback'
    | 'suggestions'
    | 'pdf'
    | 'skills'
  >,
) {
  const { customSummary, experienceBullets } = model.stream
  const { customHeadline } = model.editor
  const { liveAtsScore } = model.ats
  const { currentStep, goToStep, animationClass, resumeViewMode } = model.navigation
  const { initialProfile, lang } = model.brief
  const { isArabic } = model.locale
  return (
    <div
      key="resume"
      className={currentStep === 'resume' ? `space-y-6 ${animationClass}` : 'hidden'}
    >
      <ResumeToolbar
        feedback={model.feedback}
        ats={model.ats}
        locale={model.locale}
        suggestions={model.suggestions}
        pdf={model.pdf}
        navigation={model.navigation}
        brief={model.brief}
      />

      {resumeViewMode === 'diff' ? (
        <div className="animate-in fade-in duration-150">
          <BeforeAfterComparison
            originalHeadline={initialProfile?.headline}
            originalSummary={initialProfile?.summary}
            originalBullets={initialProfile?.workExperiences?.flatMap((w) => w.bullets) || []}
            tailoredHeadline={customHeadline}
            tailoredSummary={customSummary}
            tailoredBullets={experienceBullets}
            atsScore={liveAtsScore}
            lang={lang}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-150">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-border/80 bg-card p-6 sm:p-8 space-y-6 shadow-sm">
              <ResumeIdentity editor={model.editor} brief={model.brief} locale={model.locale} />

              <ResumeSummary stream={model.stream} editor={model.editor} locale={model.locale} />

              <ResumeExperience
                stream={model.stream}
                locale={model.locale}
                editor={model.editor}
                suggestions={model.suggestions}
              />

              <ResumeSkills skills={model.skills} locale={model.locale} />

              <ResumeBackground brief={model.brief} locale={model.locale} />
            </div>
          </div>

          <ResumeInspector
            skills={model.skills}
            ats={model.ats}
            pdf={model.pdf}
            locale={model.locale}
          />
        </div>
      )}

      <ResumeFooter goToStep={goToStep} isArabic={isArabic} />
    </div>
  )
}

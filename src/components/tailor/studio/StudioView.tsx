import { TailorCalibrationModal } from '@/components/tailor/TailorCalibrationModal'
import { TemplatePreviewModal } from '@/components/tailor/TemplatePreviewModal'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { StepHeader } from './StepHeader'
import { IntakeStep } from './IntakeStep'

import { CompletedSteps } from './CompletedSteps'
export function StudioView(model: StudioDraft) {
  const { history, ...completed } = model
  const { customSummary, experienceBullets } = model.stream
  const { editableCandidateName } = model.editor
  const { candidateSkills } = model.skills
  const {
    selectTemplate,
    selectedTemplate,
    isTemplateModalOpen,
    setIsTemplateModalOpen,
    handleDownloadPdf,
  } = model.pdf
  const { currentStep, animationClass, handleInspectLivingResume } = model.navigation
  const { jobTitle, onStopTailoring, status, streamText, errorMessage, lang } = model.brief
  const { isArabic } = model.locale
  return (
    <div className="space-y-8 overflow-x-clip" dir={isArabic ? 'rtl' : 'ltr'}>
      <TemplatePreviewModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        selectedTemplate={selectedTemplate}
        onSelectTemplate={selectTemplate}
        candidateName={editableCandidateName}
        targetRole={jobTitle}
        summary={customSummary}
        bullets={experienceBullets}
        skills={candidateSkills}
        lang={lang}
        onDownload={handleDownloadPdf}
      />

      {status === 'COMPLETED' && (
        <StepHeader navigation={model.navigation} brief={model.brief} locale={model.locale} />
      )}

      <IntakeStep
        navigation={model.navigation}
        history={history}
        brief={model.brief}
        locale={model.locale}
      />

      {currentStep === 'calibrating' && (
        <div key="calibrating" className={`py-4 ${animationClass}`}>
          <TailorCalibrationModal
            isOpen={true}
            inline={true}
            status={status}
            streamText={streamText}
            summaryPreview={customSummary}
            bulletsPreview={experienceBullets}
            errorMessage={errorMessage}
            onInspect={handleInspectLivingResume}
            onStop={onStopTailoring}
            lang={lang}
          />
        </div>
      )}

      {status === 'COMPLETED' && <CompletedSteps {...completed} />}
    </div>
  )
}

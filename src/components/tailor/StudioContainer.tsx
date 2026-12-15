'use client'
import * as React from 'react'

import { MissingProfileBanner } from '@/components/tailor/MissingProfileBanner'

import { type ResumeTemplateId } from '@/components/tailor/TemplatePreviewModal'
import { AdaptiveStudioWizard } from '@/components/tailor/AdaptiveStudioWizard'
import { TailorCopilot } from '@/components/tailor/TailorCopilot'
import type { StudioContainerProps } from '@/hooks/tailor/containerTypes'
import { StudioHeader } from './studio/StudioHeader'
import { useStudioTransport } from '@/hooks/tailor/useStudioTransport'
import { useStudioExperiences } from '@/hooks/tailor/useStudioExperiences'
import { ProviderWarning } from './studio/ProviderWarning'
export type { StudioContainerProps } from '@/hooks/tailor/containerTypes'
export function StudioContainer(props: StudioContainerProps) {
  const { userId, initialProfile, initialLatestTailoredResume, lang, dict } = props
  const transport = useStudioTransport(props)
  const {
    hasProfile,
    hasActiveProvider,
    language,
    t,
    jobTitle,
    setJobTitle,
    companyName,
    setCompanyName,
    rawJobDescription,
    setRawJobDescription,
    customInstructions,
    setCustomInstructions,
    excludedSkills,
    setExcludedSkills,
    status,
    streamText,
    setStreamText,
    errorMessage,
    tailoredResumeId,
    handleStartTailoring,
    handleStopGeneration,
    handleSelectHistoryResume,
  } = transport
  const initialExperiences = useStudioExperiences(props, tailoredResumeId)
  const [selectedTemplate, setSelectedTemplate] =
    React.useState<ResumeTemplateId>('modern-editorial')
  return (
    <div className="space-y-6 pb-12">
      <StudioHeader props={props} transport={transport} />
      {/* Friendly Alert Banner when candidate profile is missing (AC-2) */}
      {!hasProfile && <MissingProfileBanner lang={lang} dict={dict} />}

      {/* Warning banner when no provider is configured */}
      {!hasActiveProvider && <ProviderWarning lang={lang} t={t} />}

      {status === 'COMPLETED' && tailoredResumeId && (
        <TailorCopilot
          key={tailoredResumeId}
          resumeId={tailoredResumeId}
          streamText={streamText}
          locale={lang}
          userId={userId}
          onUpdate={setStreamText}
        />
      )}

      {/* Primary Distilled Experience: Adaptive Step-Flow Studio */}
      <AdaptiveStudioWizard
        initialProfile={initialProfile}
        jobTitle={jobTitle}
        companyName={companyName}
        rawJobDescription={rawJobDescription}
        customInstructions={customInstructions}
        excludedSkills={excludedSkills}
        onJobTitleChange={setJobTitle}
        onCompanyNameChange={setCompanyName}
        onRawJobDescriptionChange={setRawJobDescription}
        onCustomInstructionsChange={setCustomInstructions}
        onExcludedSkillsChange={setExcludedSkills}
        onStartTailoring={() => handleStartTailoring()}
        onStopTailoring={handleStopGeneration}
        status={status}
        streamText={streamText}
        tailoredResumeId={tailoredResumeId}
        atsScore={initialLatestTailoredResume?.atsScore || null}
        initialBreakdown={initialLatestTailoredResume?.atsBreakdown}
        initialExperiences={initialExperiences}
        hasOutreach={Boolean(
          initialLatestTailoredResume?.hasOutreach || initialLatestTailoredResume?.outreachMessage,
        )}
        hasApplication={Boolean(initialLatestTailoredResume?.hasApplication)}
        errorMessage={errorMessage}
        hasProfile={hasProfile}
        lang={lang}
        language={language}
        dict={dict}
        onDownloadPdf={() =>
          document.querySelector<HTMLButtonElement>('[data-testid="pdf-export-btn"]')?.click()
        }
        selectedTemplate={selectedTemplate}
        onSelectTemplate={setSelectedTemplate}
        onSelectHistoryResume={handleSelectHistoryResume}
      />
    </div>
  )
}

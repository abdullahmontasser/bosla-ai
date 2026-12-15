import { type TailoredJobHistoryItem } from '@/app/actions/tailor'

import { type ResumeTemplateId } from '@/lib/pdf/templates'
import type { Dictionary } from '@/lib/i18n/types'
export interface AdaptiveStudioWizardProps {
  initialProfile?: {
    id: string
    headline?: string | null
    summary?: string | null
    candidateName?: string | null
    fullName?: string | null
    email?: string | null
    phone?: string | null
    location?: string | null
    linkedin?: string | null
    linkedinUrl?: string | null
    emailVerified?: boolean
    workExperiences?: Array<{
      companyName: string
      jobTitle: string
      bullets: string[]
      startDate?: string
      endDate?: string | null
      isCurrent?: boolean
      location?: string | null
    }>
    educations?: Array<{
      schoolName: string
      degree: string
      fieldOfStudy?: string | null
      startDate?: string
      endDate?: string | null
    }>
    projects?: Array<{
      title: string
      role?: string | null
      description?: string | null
      bullets: string[]
      technologies?: string[]
    }>
    skills?: Array<{
      name: string
      category?: string | null
      level?: string | null
    }>
  } | null
  jobTitle: string
  companyName: string
  rawJobDescription: string
  customInstructions: string
  excludedSkills: string[]
  onJobTitleChange: (val: string) => void
  onCompanyNameChange: (val: string) => void
  onRawJobDescriptionChange: (val: string) => void
  onCustomInstructionsChange: (val: string) => void
  onExcludedSkillsChange: (skills: string[]) => void
  onStartTailoring: (skipConfirm?: boolean) => void
  onStopTailoring: () => void
  status: 'IDLE' | 'GENERATING' | 'COMPLETED' | 'FAILED'
  streamText: string
  tailoredResumeId: string | null
  atsScore: number | null
  initialBreakdown?: unknown | null
  initialExperiences?: Array<{
    companyName: string
    jobTitle: string
    bullets: Array<{ original: string; rewritten: string }>
  }>
  hasOutreach?: boolean
  hasApplication?: boolean
  errorMessage?: string | null
  hasProfile?: boolean
  lang: 'en' | 'ar'
  language: 'EN' | 'AR'
  dict: Partial<Dictionary>
  onDownloadPdf: () => void
  selectedTemplate: ResumeTemplateId
  onSelectTemplate: (tpl: ResumeTemplateId) => void
  onSelectHistoryResume?: (item: TailoredJobHistoryItem) => void
}

export type WizardStep = 'intake' | 'calibrating' | 'resume' | 'ats' | 'outreach' | 'export'
export type ResumeViewMode = 'document' | 'diff'

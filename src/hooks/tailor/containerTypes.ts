import type { AiProvider, ResumeGenerationStatus } from '@prisma/client'

import type { Dictionary } from '@/lib/i18n/types'
import { type TailoredResumeContentSnapshot } from '@/lib/ai/tailor-prompt'

export interface StudioContainerProps {
  userId?: string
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
    githubUrl?: string | null
    websiteUrl?: string | null
    emailVerified?: boolean
    workExperiences?: Array<{
      companyName: string
      jobTitle: string
      bullets: string[]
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
  initialActiveProvider?: AiProvider | null
  initialDefaultModel?: string | null
  configuredProviders?: AiProvider[]
  initialLatestTailoredResume?: {
    id: string
    status?: ResumeGenerationStatus
    atsScore?: number | null
    atsBreakdown?: unknown | null
    hasOutreach?: boolean
    hasApplication?: boolean
    tailoredSummary?: string | null
    tailoredContent?: TailoredResumeContentSnapshot | null
    jobPosting?: {
      title: string
      companyName: string
      rawDescription: string
    } | null
    outreachMessage?: unknown | null
    interviewPrep?: unknown | null
  } | null
  resumeLanguage?: 'EN' | 'AR'
  onResumeLanguageChange?: (lang: 'EN' | 'AR') => void
  lang: 'en' | 'ar'
  dict: Partial<Dictionary>
}

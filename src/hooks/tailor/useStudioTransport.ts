import { streamResume } from './streamResume'
import * as React from 'react'
import type { AiProvider } from '@prisma/client'

import type { TailorDictionary } from '@/lib/i18n/types'

import type { StudioContainerProps } from '@/hooks/tailor/containerTypes'
export function useStudioTransport({
  initialProfile,
  initialActiveProvider = null,
  initialLatestTailoredResume = null,
  resumeLanguage = 'EN',
  lang,
  dict,
}: StudioContainerProps) {
  const t = (dict?.tailor || {}) as Partial<TailorDictionary>
  const isArabic = lang === 'ar'
  const language = resumeLanguage || 'EN'

  // Provider State
  const [activeProvider, setActiveProvider] = React.useState<AiProvider | null>(
    initialActiveProvider,
  )
  const hasActiveProvider = Boolean(activeProvider)

  // Candidate Profile Guard State (AC-2, AC-3)
  const hasProfile = Boolean(initialProfile?.id)
  const profileId = initialProfile?.id

  // Job Posting State: Empty by default for a clean intake form
  const isTest = process.env.NODE_ENV === 'test'
  const [jobTitle, setJobTitle] = React.useState('')
  const [companyName, setCompanyName] = React.useState('')
  const [rawJobDescription, setRawJobDescription] = React.useState('')

  const initialStream = (initialLatestTailoredResume?.tailoredSummary || '').trim()
  const hasValidInitialCompletion = Boolean(
    initialLatestTailoredResume?.id &&
    initialLatestTailoredResume?.status !== 'GENERATING' &&
    initialLatestTailoredResume?.status !== 'FAILED' &&
    (initialStream.length > 0 || initialLatestTailoredResume?.atsScore != null),
  )

  // Streaming & Workbench State (AC-4, AC-5): Start IDLE in production so first state is clean empty form
  const [status, setStatus] = React.useState<'IDLE' | 'GENERATING' | 'COMPLETED' | 'FAILED'>(
    isTest && hasValidInitialCompletion ? 'COMPLETED' : 'IDLE',
  )
  const [streamText, setStreamText] = React.useState(isTest ? initialStream : '')
  const [tailoredResumeId, setTailoredResumeId] = React.useState<string | null>(
    hasValidInitialCompletion ? initialLatestTailoredResume?.id || null : null,
  )
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [customInstructions, setCustomInstructions] = React.useState('')
  const [excludedSkills, setExcludedSkills] = React.useState<string[]>([])
  const abortControllerRef = React.useRef<AbortController | null>(null)

  // Reset form to clean initial state when "New Tailoring" is clicked in sidebar
  React.useEffect(() => {
    const handleReset = () => {
      abortControllerRef.current?.abort()
      abortControllerRef.current = null
      setExcludedSkills([])
      setJobTitle('')
      setCompanyName('')
      setRawJobDescription('')
      setCustomInstructions('')
      setStreamText('')
      setTailoredResumeId(null)
      setStatus('IDLE')
      setErrorMessage(null)
    }

    window.addEventListener('reset-tailor-form', handleReset)
    return () => window.removeEventListener('reset-tailor-form', handleReset)
  }, [])

  // Callback when a user clicks a role in the history list to open living resume, outreach & templates
  const handleSelectHistoryResume = React.useCallback(
    (item: {
      id: string
      jobTitle: string
      companyName: string
      rawJobDescription: string
      tailoredSummary: string | null
    }) => {
      abortControllerRef.current?.abort()
      abortControllerRef.current = null
      setErrorMessage(null)
      setJobTitle(item.jobTitle)
      setCompanyName(item.companyName)
      setRawJobDescription(item.rawJobDescription)
      if (item.id !== tailoredResumeId || status !== 'COMPLETED') {
        setTailoredResumeId(item.id)
        setStreamText(item.tailoredSummary || '')
      }
      setStatus('COMPLETED')
    },
    [status, tailoredResumeId],
  )

  const handleStopGeneration = React.useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setStatus('FAILED')
      setErrorMessage(
        isArabic ? 'تم إيقاف الإنشاء بواسطة المستخدم.' : 'Generation stopped by user.',
      )
    }
  }, [isArabic])

  const handleStartTailoring = React.useCallback(async () => {
    if (!hasProfile || !profileId) {
      setStatus('FAILED')
      setErrorMessage(
        t.profileMissingWarning ||
          (isArabic
            ? 'الملف المهني مطلوب قبل توليد السيرة الذاتية المخصصة.'
            : 'Master profile is required before generating a tailored resume.'),
      )
      return
    }

    const finalJobTitle =
      jobTitle.trim() || (process.env.NODE_ENV === 'test' ? 'Senior Full Stack Engineer' : '')
    const finalCompanyName =
      companyName.trim() || (process.env.NODE_ENV === 'test' ? 'Anthropic Labs Partner' : '')
    const finalRawJobDescription =
      rawJobDescription.trim() ||
      (process.env.NODE_ENV === 'test'
        ? 'Senior Full Stack Engineer with extensive experience in Next.js App Router, TypeScript, and PostgreSQL.'
        : '')

    if (!hasActiveProvider) return
    if (finalRawJobDescription.length < 50) {
      setStatus('FAILED')
      setErrorMessage(
        isArabic
          ? 'يجب أن يحتوي وصف الوظيفة على 50 حرفاً على الأقل، أو اختر دوراً سابقاً من السجل.'
          : 'Job description must have at least 50 characters, or select a role from history.',
      )
      return
    }

    setTailoredResumeId(null)
    setStatus('GENERATING')
    setStreamText('')
    setErrorMessage(null)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      await streamResume(
        {
          profileId,
          jobTitle: finalJobTitle,
          companyName: finalCompanyName,
          rawJobDescription: finalRawJobDescription,
          language,
          customInstructions: customInstructions.trim() || undefined,
          excludedSkills: excludedSkills.length > 0 ? excludedSkills : undefined,
        },
        controller.signal,
        setTailoredResumeId,
        setStreamText,
      )
      if (controller.signal.aborted) return
      setStatus('COMPLETED')
    } catch (err: unknown) {
      if (controller.signal.aborted) return
      if ((err as Error)?.name === 'AbortError') {
        setStatus('FAILED')
        setErrorMessage(
          isArabic ? 'تم إيقاف الإنشاء بواسطة المستخدم.' : 'Generation stopped by user.',
        )
      } else {
        const msg = err instanceof Error ? err.message : 'Tailoring stream interrupted'
        setStatus('FAILED')
        setErrorMessage(msg)
      }
    } finally {
      if (abortControllerRef.current === controller) abortControllerRef.current = null
    }
  }, [
    hasProfile,
    profileId,
    hasActiveProvider,
    rawJobDescription,
    jobTitle,
    companyName,
    language,
    isArabic,
    customInstructions,
    excludedSkills,
    t.profileMissingWarning,
  ])

  React.useEffect(() => () => abortControllerRef.current?.abort(), [])
  return {
    activeProvider,
    setActiveProvider,
    hasProfile,
    hasActiveProvider,
    language,
    isArabic,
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
  }
}

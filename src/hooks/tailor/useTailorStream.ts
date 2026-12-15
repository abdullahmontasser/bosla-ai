import * as React from 'react'

import { parseTailoredStream } from '@/lib/ai/tailor-prompt'

import type { AdaptiveStudioWizardProps as Props } from './types'

export function useTailorStream({
  initialProfile,
  initialExperiences = [],
  streamText,
  status,
  tailoredResumeId,
}: Props) {
  const parsed = React.useMemo(() => parseTailoredStream(streamText), [streamText])
  const [summaryEdit, editSummary] = React.useState<{ source: string; value: string }>()
  const setCustomSummary = (value: string) => editSummary({ source: parsed.summary, value })
  const customSummary =
    summaryEdit?.source === parsed.summary
      ? summaryEdit.value
      : parsed.summary ||
        initialProfile?.summary ||
        'Senior Full Stack Engineer with 6+ years designing high-throughput web architectures, building real-time AI streaming integrations, and leading cross-functional engineering initiatives with measured business impact.'

  const [experienceBullets, setExperienceBullets] = React.useState<string[]>(() => {
    if (parsed.bullets.length) return parsed.bullets
    if (initialExperiences.length > 0) {
      return initialExperiences.flatMap((w) => w.bullets.map((b) => b.rewritten))
    }
    if (initialProfile?.workExperiences && initialProfile.workExperiences.length > 0) {
      return initialProfile.workExperiences.flatMap((w) => w.bullets)
    }
    return [
      'Architected cloud deployment pipelines using TypeScript, reducing production deployment latency by 42%.',
      'Engineered bilingual high-throughput user interfaces compliant with WCAG 2.1 AA and RTL standards.',
      'Optimized database queries and relational indices, cutting API response times by 35% under peak load.',
    ]
  })
  const [acceptedSuggestions, setAcceptedSuggestions] = React.useState<Set<number>>(new Set())
  const [dismissedSuggestions, setDismissedSuggestions] = React.useState<Set<number>>(new Set())
  const [isAtsAuditAccepted, setIsAtsAuditAccepted] = React.useState<boolean>(false)

  // The session remounts per resume. Agent updates only replace the summary.
  const [restore] = React.useState(status === 'COMPLETED')
  React.useEffect(() => {
    if (restore && tailoredResumeId) {
      try {
        const storedAtsAccepted = localStorage.getItem(`ats_accepted_${tailoredResumeId}`)
        if (storedAtsAccepted === 'true') {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setIsAtsAuditAccepted(true)
        }
        const storedBullets = localStorage.getItem(`tailored_bullets_${tailoredResumeId}`)
        if (storedBullets) {
          const parsed = JSON.parse(storedBullets)
          if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            parsed.every((b) => typeof b === 'string' && b.trim())
          ) {
            setExperienceBullets(parsed)
          }
        }
        const storedAccepted = localStorage.getItem(`tailored_accepted_${tailoredResumeId}`)
        if (storedAccepted) {
          const parsed = JSON.parse(storedAccepted)
          if (Array.isArray(parsed) && parsed.every((i) => Number.isInteger(i) && i >= 0)) {
            setAcceptedSuggestions(new Set(parsed))
          }
        }
      } catch {}
    }
  }, [restore, tailoredResumeId])

  const generating = React.useRef(status === 'GENERATING')
  React.useEffect(() => {
    const wasGenerating = generating.current
    generating.current = status === 'GENERATING'
    if ((generating.current || wasGenerating) && parsed.bullets.length) {
      setExperienceBullets(parsed.bullets)
    }
  }, [parsed, status])
  return {
    customSummary,
    setCustomSummary,
    experienceBullets,
    setExperienceBullets,
    acceptedSuggestions,
    setAcceptedSuggestions,
    dismissedSuggestions,
    setDismissedSuggestions,
    isAtsAuditAccepted,
    setIsAtsAuditAccepted,
  }
}

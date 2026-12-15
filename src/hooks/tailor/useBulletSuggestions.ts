import * as React from 'react'

import type { AdaptiveStudioWizardProps as Props } from './types'
import { generateContextualBulletSuggestion } from './suggestions'

import type { useTailorStream } from './useTailorStream'
import type { useTailorSkills } from './useTailorSkills'
import type { useFixFeedback } from './useFixFeedback'

type Stream = ReturnType<typeof useTailorStream>
type Skills = ReturnType<typeof useTailorSkills>
type Feedback = ReturnType<typeof useFixFeedback>
export function useBulletSuggestions(
  { jobTitle, companyName, lang, tailoredResumeId }: Props,
  {
    experienceBullets,
    setExperienceBullets,
    acceptedSuggestions,
    setAcceptedSuggestions,
    dismissedSuggestions,
    setDismissedSuggestions,
  }: Stream,
  { allJobKeywords }: Skills,
  { setActiveFixMessage, setAppliedFixesCount }: Feedback,
) {
  const isArabic = lang === 'ar'
  function accept(entries: { idx: number; suggestion: { text: string } }[]) {
    const byIndex = new Map(entries.map(({ idx, suggestion }) => [idx, suggestion.text]))
    const bullets = experienceBullets.map((bullet, idx) => byIndex.get(idx) ?? bullet)
    const accepted = new Set([...acceptedSuggestions, ...byIndex.keys()])
    setExperienceBullets(bullets)
    setAcceptedSuggestions(accepted)
    if (tailoredResumeId) {
      try {
        localStorage.setItem(`tailored_bullets_${tailoredResumeId}`, JSON.stringify(bullets))
        localStorage.setItem(`tailored_accepted_${tailoredResumeId}`, JSON.stringify([...accepted]))
      } catch {
        // Editing still works without persistent browser storage.
      }
    }
  }
  const handleAcceptSuggestion = (
    bulletIdx: number,
    suggestion: { text: string; delta: number; label: string },
  ) => {
    accept([{ idx: bulletIdx, suggestion }])
    setAppliedFixesCount((prev) => prev + 1)
    setActiveFixMessage(
      isArabic
        ? `تم تطبيق: ${suggestion.label} (+${suggestion.delta}% ATS)`
        : `Applied: ${suggestion.label} (+${suggestion.delta}% ATS)`,
    )
    setTimeout(() => setActiveFixMessage(null), 3000)
  }

  // In-Context AI Suggestion: Dismiss
  const handleDismissSuggestion = (bulletIdx: number) => {
    setDismissedSuggestions((prev) => new Set(prev).add(bulletIdx))
  }

  // Every open suggestion across all experience sections, in document order.
  const pendingSuggestionEntries = React.useMemo(() => {
    return experienceBullets.flatMap((bullet, idx) => {
      if (acceptedSuggestions.has(idx) || dismissedSuggestions.has(idx)) return []
      const suggestion = generateContextualBulletSuggestion(
        bullet,
        idx,
        jobTitle,
        companyName,
        allJobKeywords,
        isArabic,
      )
      return suggestion ? [{ idx, suggestion }] : []
    })
  }, [
    experienceBullets,
    acceptedSuggestions,
    dismissedSuggestions,
    jobTitle,
    companyName,
    allJobKeywords,
    isArabic,
  ])

  // Apply every open suggestion in one pass so the whole CV updates together.
  const handleAcceptAllSuggestions = () => {
    if (pendingSuggestionEntries.length === 0) return
    accept(pendingSuggestionEntries)
    setAppliedFixesCount((prev) => prev + pendingSuggestionEntries.length)
    setActiveFixMessage(
      isArabic
        ? `تم تطبيق ${pendingSuggestionEntries.length} تحسينات ذكية على جميع أقسام السيرة`
        : `Applied ${pendingSuggestionEntries.length} AI fixes across all resume sections`,
    )
    setTimeout(() => setActiveFixMessage(null), 3000)
  }

  return {
    handleAcceptSuggestion,
    handleDismissSuggestion,
    handleAcceptAllSuggestions,
    pendingSuggestionEntries,
  }
}

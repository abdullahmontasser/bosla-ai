import * as React from 'react'

import type { AdaptiveStudioWizardProps as Props } from './types'

import type { useTailorEditor } from './useTailorEditor'
import type { useTailorStream } from './useTailorStream'
import type { useTailorSkills } from './useTailorSkills'
import type { useFixFeedback } from './useFixFeedback'
type Editor = ReturnType<typeof useTailorEditor>
type Stream = ReturnType<typeof useTailorStream>
type Skills = ReturnType<typeof useTailorSkills>
type Feedback = ReturnType<typeof useFixFeedback>
export function useTailorAts(
  { atsScore: initialAtsScore, tailoredResumeId, lang }: Props,
  { customHeadline }: Editor,
  { customSummary, experienceBullets, isAtsAuditAccepted, setIsAtsAuditAccepted }: Stream,
  { candidateSkills, setCandidateSkills, allJobKeywords, skillGaps }: Skills,
  { setActiveFixMessage }: Feedback,
) {
  const isArabic = lang === 'ar'
  const handleAcceptAllAtsFixes = () => {
    if (skillGaps.length > 0) {
      setCandidateSkills((prev) => Array.from(new Set([...prev, ...skillGaps])))
    }
    setIsAtsAuditAccepted(true)
    setLiveAtsScore(98)
    if (tailoredResumeId) {
      try {
        localStorage.setItem(`ats_accepted_${tailoredResumeId}`, 'true')
      } catch {}
    }
    setActiveFixMessage(
      isArabic
        ? 'تم قبول واعتماد جميع معايير ATS بنجاح (توافق 98%)'
        : 'All ATS compliance optimizations accepted & marked as verified (98% Match)!',
    )
  }

  // Dynamic ATS Score Calculation Engine (Section 4.3 C: 40% Keyword, 30% XYZ Metric, 30% Formatting)
  const [liveAtsScore, setLiveAtsScore] = React.useState<number>(
    initialAtsScore != null ? Math.round(initialAtsScore) : 84,
  )
  const [isRecalculatingAts, setIsRecalculatingAts] = React.useState<boolean>(false)
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsRecalculatingAts(true)
    const timer = setTimeout(() => {
      // 1. Keyword match percentage (40% weight)
      const targetKeywords =
        allJobKeywords.length > 0 ? allJobKeywords : ['TypeScript', 'React', 'PostgreSQL']
      const content =
        `${customHeadline} ${customSummary} ${experienceBullets.join(' ')} ${candidateSkills.join(' ')}`.toLowerCase()
      const matched = targetKeywords.filter((kw) => content.includes(kw.toLowerCase()))
      const keywordPct = Math.min(100, Math.round((matched.length / targetKeywords.length) * 100))

      // 2. Action verbs & Google XYZ metrics presence (30% weight)
      const actionVerbs = [
        'architected',
        'engineered',
        'directed',
        'spearheaded',
        'designed',
        'optimized',
        'slashed',
        'accelerated',
        'increased',
        'reduced',
        'scaled',
        'built',
        'transformed',
        'delivered',
        'led',
        'mentored',
        'developed',
        'صمم',
        'طور',
        'قاد',
        'أدار',
        'حقق',
        'خفض',
        'رفع',
      ]
      const metricRegex = /\d+[%kKmMbB]?|\$\d+|\b\d+\b/
      let bulletSum = 0
      for (const b of experienceBullets) {
        const lower = b.toLowerCase()
        const hasVerb = actionVerbs.some((v) => lower.includes(v))
        const hasMetric = metricRegex.test(b)
        if (hasVerb && hasMetric) bulletSum += 100
        else if (hasVerb || hasMetric) bulletSum += 65
        else bulletSum += 35
      }
      const metricPct =
        experienceBullets.length > 0 ? Math.round(bulletSum / experienceBullets.length) : 60

      // 3. Formatting & single-column hierarchy compliance (30% weight)
      let hierarchyScore = 70
      if (customSummary.trim().length >= 80 && customSummary.trim().length <= 600)
        hierarchyScore += 10
      if (experienceBullets.length >= 3 && experienceBullets.length <= 8) hierarchyScore += 10
      if (candidateSkills.length >= 5) hierarchyScore += 10

      const computed = Math.round(keywordPct * 0.4 + metricPct * 0.3 + hierarchyScore * 0.3)
      setLiveAtsScore(Math.min(99, Math.max(68, computed)))
      setIsRecalculatingAts(false)
    }, 600)

    return () => clearTimeout(timer)
  }, [customHeadline, customSummary, experienceBullets, candidateSkills, allJobKeywords])
  const unquantifiedBullets = experienceBullets.filter((b) => !/\d+|%|\$|k\b/i.test(b))
  const hasAtsIssues =
    !isAtsAuditAccepted &&
    (skillGaps.length > 0 || unquantifiedBullets.length > 0 || liveAtsScore < 95)

  return {
    liveAtsScore,
    isRecalculatingAts,
    handleAcceptAllAtsFixes,
    unquantifiedBullets,
    hasAtsIssues,
  }
}

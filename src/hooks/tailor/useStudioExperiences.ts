import * as React from 'react'

import { getResumeBulletText } from '@/lib/ai/tailor-prompt'

import type { StudioContainerProps } from '@/hooks/tailor/containerTypes'

export function useStudioExperiences(
  { initialProfile, initialLatestTailoredResume }: StudioContainerProps,
  tailoredResumeId: string | null,
) {
  return React.useMemo(() => {
    const snapshotExps = initialLatestTailoredResume?.tailoredContent?.tailoredExperiences
    if (
      tailoredResumeId === initialLatestTailoredResume?.id &&
      Array.isArray(snapshotExps) &&
      snapshotExps.length > 0
    ) {
      return snapshotExps.map((exp, idx) => {
        const origExp = initialProfile?.workExperiences?.[idx]
        return {
          companyName: exp.companyName,
          jobTitle: exp.jobTitle,
          bullets: (exp.bullets || []).map((b, bIdx) => {
            const text = getResumeBulletText(b)
            return {
              original: origExp?.bullets?.[bIdx] || text,
              rewritten: text,
              tailored: text,
            }
          }),
        }
      })
    }

    return (
      initialProfile?.workExperiences?.map((exp) => ({
        companyName: exp.companyName,
        jobTitle: exp.jobTitle,
        bullets: exp.bullets.map((b) => ({
          original: b,
          rewritten: b,
        })),
      })) || []
    )
  }, [initialProfile, initialLatestTailoredResume, tailoredResumeId])
}

import * as React from 'react'

import type { AdaptiveStudioWizardProps as Props } from './types'

import { categorizeSkills } from './categorizeSkills'
import type { useFixFeedback } from './useFixFeedback'
export function useTailorSkills(
  { initialProfile, rawJobDescription, lang }: Props,
  { setActiveFixMessage, setAppliedFixesCount }: ReturnType<typeof useFixFeedback>,
) {
  const isArabic = lang === 'ar'
  const [candidateSkills, setCandidateSkills] = React.useState<string[]>(() => {
    if (initialProfile?.skills && initialProfile.skills.length > 0) {
      return initialProfile.skills.map((s) => s.name)
    }
    return ['TypeScript', 'React', 'Next.js App Router', 'PostgreSQL', 'Tailwind CSS', 'Prisma ORM']
  })
  const [newSkillInput, setNewSkillInput] = React.useState('')
  const [showAddSkillInput, setShowAddSkillInput] = React.useState(false)
  const allJobKeywords = React.useMemo(() => {
    const defaultKeywords = [
      'TypeScript',
      'Next.js',
      'React',
      'PostgreSQL',
      'Prisma ORM',
      'Vercel AI SDK',
      'Tailwind CSS',
      'GraphQL',
      'Docker',
      'System Architecture',
      'CI/CD Pipelines',
      'RTL Layouts',
    ]

    const text = rawJobDescription.toLowerCase()
    return defaultKeywords.filter(
      (kw) =>
        text.includes(kw.toLowerCase()) ||
        kw
          .toLowerCase()
          .split(' ')
          .some((part) => text.includes(part)),
    )
  }, [rawJobDescription])

  // Matched Skills: Candidate skills present in job requirements
  const matchedSkills = React.useMemo(() => {
    return candidateSkills.filter((s) =>
      allJobKeywords.some(
        (kw) =>
          kw.toLowerCase() === s.toLowerCase() ||
          rawJobDescription.toLowerCase().includes(s.toLowerCase()),
      ),
    )
  }, [candidateSkills, allJobKeywords, rawJobDescription])

  // Candidate Core Skills: Profile skills not explicitly required by target job
  const coreSkills = React.useMemo(() => {
    return candidateSkills.filter((s) => !matchedSkills.includes(s))
  }, [candidateSkills, matchedSkills])

  // Skill Gap Recommendations: In job requirements but candidate hasn't listed yet
  const skillGaps = React.useMemo(() => {
    return allJobKeywords.filter(
      (kw) =>
        !candidateSkills.some(
          (cs) =>
            cs.toLowerCase() === kw.toLowerCase() || kw.toLowerCase().includes(cs.toLowerCase()),
        ),
    )
  }, [allJobKeywords, candidateSkills])

  // AI Categorization for Skills (Item 1)
  const [isSkillsAiCategorized, setIsSkillsAiCategorized] = React.useState<boolean>(true)

  const categorizedSkills = React.useMemo(
    () => categorizeSkills(candidateSkills),
    [candidateSkills],
  )
  // Add a recommended skill to candidate profile with 1 click
  const handleAddSkill = (skillName: string) => {
    const trimmed = skillName.trim()
    if (!trimmed || candidateSkills.includes(trimmed)) return
    setCandidateSkills((prev) => [...prev, trimmed])
    setNewSkillInput('')
    setShowAddSkillInput(false)
    setActiveFixMessage(
      isArabic
        ? `تمت إضافة المهارة: ${trimmed} (+3% توافق ATS)`
        : `Added Skill: ${trimmed} (+3% ATS Match)`,
    )
    setAppliedFixesCount((prev) => prev + 1)
    setTimeout(() => setActiveFixMessage(null), 3000)
  }

  const handleRemoveSkill = (skillName: string) => {
    setCandidateSkills((prev) => prev.filter((s) => s !== skillName))
  }

  return {
    candidateSkills,
    setCandidateSkills,
    newSkillInput,
    setNewSkillInput,
    showAddSkillInput,
    setShowAddSkillInput,
    allJobKeywords,
    matchedSkills,
    coreSkills,
    skillGaps,
    isSkillsAiCategorized,
    setIsSkillsAiCategorized,
    categorizedSkills,
    handleAddSkill,
    handleRemoveSkill,
  }
}

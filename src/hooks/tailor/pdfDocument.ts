import type { AdaptiveStudioWizardProps as Props } from './types'

import type { useTailorEditor } from './useTailorEditor'
import type { useTailorStream } from './useTailorStream'
import type { useTailorSkills } from './useTailorSkills'

type Editor = ReturnType<typeof useTailorEditor>
type Stream = ReturnType<typeof useTailorStream>
type Skills = ReturnType<typeof useTailorSkills>

export function pdfDocument(
  { initialProfile, companyName, jobTitle, language }: Props,
  {
    editableCandidateName,
    customHeadline,
    editableEmail,
    editablePhone,
    editableLocation,
    editableLinkedIn,
  }: Editor,
  { customSummary, experienceBullets }: Stream,
  { categorizedSkills }: Skills,
) {
  const isArabic = language === 'AR'
  // Build live experiences payload
  const primaryExp = initialProfile?.workExperiences?.[0] || {
    companyName: companyName || 'Technology Systems Corp',
    jobTitle: jobTitle || 'Lead Software Architect',
    startDate: '2021',
    endDate: null,
    isCurrent: true,
    location: null as string | null,
  }

  const experiencesPayload = [
    {
      companyName: primaryExp.companyName,
      jobTitle: primaryExp.jobTitle,
      location: primaryExp.location || null,
      startDate: primaryExp.startDate || '2021',
      endDate: primaryExp.endDate || null,
      isCurrent: primaryExp.isCurrent ?? true,
      bullets: experienceBullets.map((b) => ({ rewritten: b })),
    },
    ...(initialProfile?.workExperiences?.slice(1) || []).map((exp) => ({
      companyName: exp.companyName,
      jobTitle: exp.jobTitle,
      location: exp.location || null,
      startDate: exp.startDate
        ? exp.startDate.includes('-')
          ? exp.startDate.split('-')[0]
          : exp.startDate
        : null,
      endDate: exp.endDate
        ? exp.endDate.includes('-')
          ? exp.endDate.split('-')[0]
          : exp.endDate
        : null,
      isCurrent: exp.isCurrent,
      bullets: (exp.bullets || []).map((b) => ({ rewritten: b })),
    })),
  ]

  const categorizedSkillsPayload = categorizedSkills.map((c) => ({
    category: isArabic ? c.labelAr : c.labelEn,
    skills: c.skills,
  }))

  const educationsPayload = (initialProfile?.educations || []).map((edu) => ({
    institution: edu.schoolName || '',
    degree: edu.degree || '',
    fieldOfStudy: edu.fieldOfStudy || null,
    startDate: edu.startDate
      ? edu.startDate.includes('-')
        ? edu.startDate.split('-')[0]
        : edu.startDate
      : null,
    endDate: edu.endDate
      ? edu.endDate.includes('-')
        ? edu.endDate.split('-')[0]
        : edu.endDate
      : null,
  }))

  const projectsPayload = (initialProfile?.projects || []).map((p) => ({
    title: p.title || (p as { name?: string }).name || '',
    role: p.role || null,
    description: p.description || null,
    technologies: Array.isArray(p.technologies) ? p.technologies : [],
  }))

  return {
    language,
    fullName: editableCandidateName,
    headline: customHeadline,
    email: editableEmail,
    phone: editablePhone,
    location: editableLocation,
    linkedinUrl: editableLinkedIn,
    summary: customSummary,
    experiences: experiencesPayload,
    categorizedSkills: categorizedSkillsPayload,
    educations: educationsPayload,
    projects: projectsPayload,
  }
}

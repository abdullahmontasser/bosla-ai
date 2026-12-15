import * as React from 'react'

import type { AdaptiveStudioWizardProps as Props } from './types'

import type { useTailorStream } from './useTailorStream'
import type { useTailorSkills } from './useTailorSkills'

export function useTailorOutreach(
  { initialProfile, companyName, jobTitle }: Props,
  { candidateSkills }: ReturnType<typeof useTailorSkills>,
  { experienceBullets }: ReturnType<typeof useTailorStream>,
) {
  const [outreachTone, setOutreachTone] = React.useState<
    'PROFESSIONAL' | 'CONVERSATIONAL' | 'DIRECT'
  >('PROFESSIONAL')
  const [copiedOutreachKey, setCopiedOutreachKey] = React.useState<string | null>(null)

  const handleCopyOutreach = (key: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedOutreachKey(key)
      setTimeout(() => setCopiedOutreachKey(null), 2000)
    }
  }
  const candidateName = initialProfile?.candidateName || 'Abdullah Montasser'
  const targetCompany = companyName || 'your engineering team'
  const targetTitle = jobTitle || 'Senior Engineer'
  const topSkills = candidateSkills.slice(0, 2).join(' & ') || 'modern cloud systems'

  // Message 1: LinkedIn Connection Note (<300 chars)
  const connectionNote =
    outreachTone === 'CONVERSATIONAL'
      ? `Hey! Big fan of what ${targetCompany} is building. With deep experience in ${topSkills}, I recently tailored my profile for the ${targetTitle} role and would love to connect and follow your team's journey!`
      : outreachTone === 'DIRECT'
        ? `Hello! Applying for the ${targetTitle} role at ${targetCompany}. Backed by strong experience in ${topSkills}, I'd value connecting directly to share relevant portfolio metrics.`
        : `Hi! I've been following ${targetCompany}'s engineering work. With extensive experience in ${topSkills}, I tailored my profile for the ${targetTitle} role and would appreciate connecting!`

  // Message 2: Hiring Manager Direct InMail
  const inMailSubject = `Re: ${targetTitle} — ${candidateName}`
  const inMailBody =
    outreachTone === 'CONVERSATIONAL'
      ? `Hi there,\n\nI saw your team is growing and hiring for a ${targetTitle}. Over the past few years, I've built high-throughput web apps and ${experienceBullets[0] || 'scaled cloud pipelines with measured impact'}.\n\nGiven ${targetCompany}'s roadmap, I'm confident I could make an immediate contribution. Would love to grab 10 minutes for a quick chat!\n\nBest,\n${candidateName}`
      : outreachTone === 'DIRECT'
        ? `Hi,\n\nI'm reaching out regarding the ${targetTitle} role at ${targetCompany}.\n\nKey qualifications:\n• ${experienceBullets[0] || 'Architected scalable cloud pipelines with 40%+ latency reductions'}\n• Core stack: ${candidateSkills.slice(0, 3).join(', ')}\n\nCan we set up a brief conversation this week?\n\nRegards,\n${candidateName}`
        : `Dear Hiring Team,\n\nI noticed you are looking for a ${targetTitle} at ${targetCompany}. In my recent roles, I ${experienceBullets[0] || 'delivered high-throughput architectures and led full-stack engineering initiatives'}.\n\nWith deep proficiency in ${candidateSkills.slice(0, 3).join(', ')}, I can accelerate your product deliverables immediately.\n\nCould we connect for a brief 10-minute sync this week?\n\nSincerely,\n${candidateName}`

  // Message 3: Post-Application Follow-Up Email
  const emailSubject = `Application Follow-Up: ${targetTitle} — ${candidateName}`
  const emailBody = `Dear ${companyName || 'Hiring'} Team,\n\nI recently submitted my application for the ${targetTitle} position. I wanted to reiterate my strong enthusiasm for joining ${targetCompany} and emphasize how my experience in ${candidateSkills.slice(0, 3).join(', ')} directly aligns with your tech stack.\n\nLooking forward to the possibility of speaking with your team.\n\nWarm regards,\n${candidateName}`

  return {
    outreachTone,
    setOutreachTone,
    copiedOutreachKey,
    handleCopyOutreach,
    connectionNote,
    inMailBody,
    inMailSubject,
    emailSubject,
    emailBody,
  }
}

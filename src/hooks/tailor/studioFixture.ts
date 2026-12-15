import { vi } from 'vitest'
import type { AdaptiveStudioWizardProps } from './types'
export function studioFixture(): AdaptiveStudioWizardProps {
  return {
    initialProfile: {
      id: 'prof_1',
      candidateName: 'Abdullah Montasser',
      headline: 'Staff Full Stack Architect',
      summary:
        'Experienced engineering leader building distributed systems and high-throughput web apps.',
      workExperiences: [
        {
          companyName: 'Tech Innovators',
          jobTitle: 'Lead Software Architect',
          bullets: [
            'Architected scalable microservices using TypeScript, reducing production latency by 42%.',
            'Engineered bilingual high-throughput user interfaces compliant with WCAG 2.1 AA and RTL.',
          ],
        },
      ],
      skills: [
        { name: 'TypeScript' },
        { name: 'Next.js' },
        { name: 'PostgreSQL' },
        { name: 'GraphQL' },
      ],
    },
    jobTitle: 'Senior Full Stack Engineer',
    companyName: 'Anthropic Labs Partner',
    rawJobDescription:
      'Seeking Senior Full Stack Engineer with strong TypeScript, React, Next.js, and PostgreSQL expertise to architect AI streaming pipelines.',
    customInstructions: '',
    excludedSkills: [],
    onJobTitleChange: vi.fn(),
    onCompanyNameChange: vi.fn(),
    onRawJobDescriptionChange: vi.fn(),
    onCustomInstructionsChange: vi.fn(),
    onExcludedSkillsChange: vi.fn(),
    onStartTailoring: vi.fn(),
    onStopTailoring: vi.fn(),
    status: 'COMPLETED' as const,
    streamText: '### SUMMARY\nInitial\n### BULLETS\n- Original',
    tailoredResumeId: 'one',
    atsScore: 84,
    hasOutreach: false,
    hasApplication: false,
    hasProfile: true,
    lang: 'en' as const,
    language: 'EN' as const,
    dict: {},
    onDownloadPdf: vi.fn(),
    selectedTemplate: 'harvard-classic' as const,
    onSelectTemplate: vi.fn(),
  }
}

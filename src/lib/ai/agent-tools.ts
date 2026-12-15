import { prisma } from '@/lib/prisma'
import {
  InspectJobPostingArgsSchema,
  InspectResumeSummaryArgsSchema,
  TailorResumeSectionArgsSchema,
  SaveMemoryFactArgsSchema,
  SuggestInterviewQuestionsArgsSchema,
  UpdateApplicationStageArgsSchema,
} from '@/lib/validations/agent'

export function getAgentTools(userId: string) {
  return {
    inspectResumeSummary: {
      description: 'Read the summary of a completed tailored resume owned by the candidate.',
      inputSchema: InspectResumeSummaryArgsSchema,
      execute: async ({ resumeId }: { resumeId: string }) => {
        const resume = await prisma.tailoredResume.findFirst({
          where: { id: resumeId, userId, status: 'COMPLETED' },
          select: { tailoredSummary: true },
        })
        return resume ? { summary: resume.tailoredSummary || '' } : { error: 'Resume unavailable' }
      },
    },
    inspectJobPosting: {
      description:
        'Inspect the full details of a saved job posting to tailor resumes or generate targeted advice.',
      inputSchema: InspectJobPostingArgsSchema,
      execute: async ({ jobPostingId }: { jobPostingId: string }) => {
        try {
          const posting = await prisma.jobPosting.findFirst({
            where: {
              id: jobPostingId,
              userId,
            },
            select: {
              id: true,
              title: true,
              companyName: true,
              rawDescription: true,
              createdAt: true,
            },
          })

          if (!posting) {
            return { error: 'Job posting not found or unauthorized' }
          }

          return {
            id: posting.id,
            title: posting.title,
            companyName: posting.companyName,
            description: `<untrusted_job_description>\n${posting.rawDescription
              .slice(0, 4000)
              .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')}\n</untrusted_job_description>`,
          }
        } catch (err) {
          console.error('inspectJobPosting tool error:', err)
          return { error: 'Failed to inspect job posting' }
        }
      },
    },

    tailorResumeSection: {
      description:
        'Propose an update to a specific resume section (e.g. summary, experience bullets, skills) with human in the loop candidate approval.',
      inputSchema: TailorResumeSectionArgsSchema,
    },

    saveMemoryFact: {
      description:
        'Extract an authentic career memory fact (skill, target_role, salary, experience, preference) from candidate conversation to save into profile.',
      inputSchema: SaveMemoryFactArgsSchema,
    },

    suggestInterviewQuestions: {
      description:
        'Suggest tailored STAR behavioral and technical interview questions for a target job role.',
      inputSchema: SuggestInterviewQuestionsArgsSchema,
      execute: async ({ roleTitle, topic }: { roleTitle: string; topic?: string }) => {
        return {
          roleTitle,
          topic: topic || 'General Competency',
          questions: [
            `Can you describe a challenging project in your role as ${roleTitle} and how you drove measurable results?`,
            `How do you handle unexpected roadblocks or technical trade-offs when collaborating with cross-functional teams?`,
            `What strategic improvements would you prioritize in your first 90 days as ${roleTitle}?`,
          ],
        }
      },
    },

    updateApplicationStage: {
      description:
        'Move a job application to a new stage in the Kanban tracker. Requires candidate confirmation.',
      inputSchema: UpdateApplicationStageArgsSchema,
    },
  }
}

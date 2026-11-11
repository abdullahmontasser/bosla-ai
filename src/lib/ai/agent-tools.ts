import { prisma } from '@/lib/prisma'
import {
  InspectJobPostingArgsSchema,
  TailorResumeSectionArgsSchema,
  SaveMemoryFactArgsSchema,
  SuggestInterviewQuestionsArgsSchema,
  UpdateApplicationStageArgsSchema,
} from '@/lib/validations/agent'

export function getAgentTools(userId: string) {
  return {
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
            description: posting.rawDescription.slice(0, 4000),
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

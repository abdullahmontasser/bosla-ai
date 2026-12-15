import { z } from 'zod'

export const AgentContextPayloadSchema = z.object({
  page: z.enum(['tailor', 'prep', 'tracker', 'workspace']),
  locale: z.enum(['ar', 'en']).default('en'),
  entityId: z.string().optional(),
  activeJobId: z.string().optional(),
})

export const InspectJobPostingArgsSchema = z.object({
  jobPostingId: z.string().min(1, 'Job posting ID is required'),
})

export const InspectResumeSummaryArgsSchema = z.object({
  resumeId: z.string().min(1),
})

export const TailorResumeSectionArgsSchema = z.object({
  targetPath: z.string().min(1, 'Target path is required'),
  targetLabel: z.string().min(1, 'Target label is required'),
  content: z.string().min(1, 'Content is required'),
  actionTitle: z.string().optional(),
  description: z.string().optional(),
})

export const MemoryCategorySchema = z.enum([
  'skill',
  'target_role',
  'salary',
  'experience',
  'preference',
])

export const SaveMemoryFactArgsSchema = z.object({
  category: MemoryCategorySchema,
  key: z.string().min(1, 'Key is required'),
  value: z.string().min(1, 'Value is required'),
})

export const SuggestInterviewQuestionsArgsSchema = z.object({
  roleTitle: z.string().min(1, 'Role title is required'),
  topic: z.string().optional(),
})

export const UpdateApplicationStageArgsSchema = z.object({
  applicationId: z.string().min(1, 'Application ID is required'),
  newStage: z.enum(['SAVED', 'APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED']),
  targetLabel: z.string().optional(),
})

export const AgentRequestSchema = z.object({
  messages: z
    .array(
      z.looseObject({
        id: z.string().min(1),
        role: z.enum(['user', 'assistant']),
        parts: z.array(z.looseObject({ type: z.string().min(1) })),
      }),
    )
    .max(200),
  context: AgentContextPayloadSchema,
})

export type AgentContextPayloadInput = z.infer<typeof AgentContextPayloadSchema>
export type AgentRequestInput = z.infer<typeof AgentRequestSchema>
export type InspectJobPostingArgs = z.infer<typeof InspectJobPostingArgsSchema>
export type TailorResumeSectionArgs = z.infer<typeof TailorResumeSectionArgsSchema>
export type SaveMemoryFactArgs = z.infer<typeof SaveMemoryFactArgsSchema>

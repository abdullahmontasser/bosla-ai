'use server'

import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { updateApplicationStatusAndOrder } from '@/lib/db/applications'
import { calculateSortOrder } from '@/lib/kanban-utils'
import { SaveMemoryFactArgsSchema, UpdateApplicationStageArgsSchema } from '@/lib/validations/agent'
import { z } from 'zod'

export async function moveAgentApplication(applicationId: string, newStage: string) {
  const session = await auth()
  if (!session?.user?.id) return { success: false as const, error: 'Unauthorized' }
  const parsed = UpdateApplicationStageArgsSchema.safeParse({ applicationId, newStage })
  if (!parsed.success) return { success: false as const, error: 'Invalid application stage' }

  try {
    const last = await prisma.application.findFirst({
      where: { userId: session.user.id, status: parsed.data.newStage },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    })
    const application = await updateApplicationStatusAndOrder(
      session.user.id,
      applicationId,
      parsed.data.newStage,
      calculateSortOrder(last?.sortOrder, null),
    )
    return { success: true as const, application }
  } catch {
    return { success: false as const, error: 'Could not move application' }
  }
}

const StoredFactSchema = SaveMemoryFactArgsSchema.extend({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  sourceMessageId: z.string().min(1).optional(),
})
const StoredFactsSchema = z.array(StoredFactSchema)

export async function saveAgentMemoryFact(locale: 'ar' | 'en', input: unknown) {
  const session = await auth()
  if (!session?.user?.id) return { success: false, error: 'Unauthorized' }
  const fact = StoredFactSchema.safeParse(input)
  if (!fact.success || !['ar', 'en'].includes(locale))
    return { success: false, error: 'Invalid fact' }

  try {
    await prisma.$transaction(
      async (tx) => {
        const profile = await tx.profile.findFirst({
          where: {
            userId: session.user!.id!,
            language: locale === 'ar' ? 'AR' : 'EN',
          },
          orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
        })
        const target =
          profile ??
          (await tx.profile.create({
            data: {
              userId: session.user!.id!,
              language: locale === 'ar' ? 'AR' : 'EN',
              fullName: session.user!.name || (locale === 'ar' ? 'المرشح' : 'Candidate'),
              email: session.user!.email || null,
              isDefault: true,
            },
          }))
        const existing = StoredFactsSchema.parse(target.careerMemory)
        const updated = [...existing.filter((item) => item.id !== fact.data.id), fact.data]
        await tx.profile.update({ where: { id: target.id }, data: { careerMemory: updated } })
      },
      { isolationLevel: 'Serializable' },
    )
    return { success: true }
  } catch {
    return { success: false, error: 'Could not save fact to the default profile' }
  }
}

export async function updateAgentResumeSummary(
  resumeId: string,
  summary: string,
  previous: string,
) {
  const session = await auth()
  if (!session?.user?.id) return { success: false as const, error: 'Unauthorized' }
  const parsed = z.string().trim().min(1).max(5000).safeParse(summary)
  if (!parsed.success) return { success: false as const, error: 'Invalid summary' }

  try {
    const resume = await prisma.tailoredResume.findFirst({
      where: { id: resumeId, userId: session.user.id, status: 'COMPLETED' },
    })
    if (!resume || (resume.tailoredSummary || '') !== previous) {
      return {
        success: false as const,
        error: 'Resume changed or is unavailable. Reload and try again.',
      }
    }
    const content = resume.tailoredContent
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
      return { success: false as const, error: 'Invalid resume content' }
    }
    const snapshot = { ...content, tailoredSummary: parsed.data }
    const result = await prisma.tailoredResume.updateMany({
      where: { id: resume.id, userId: session.user.id, updatedAt: resume.updatedAt },
      data: { tailoredSummary: parsed.data, tailoredContent: snapshot, atsScore: null },
    })
    if (!result.count)
      return { success: false as const, error: 'Resume changed. Reload and try again.' }
    return { success: true as const, snapshot, summary: parsed.data }
  } catch {
    return { success: false as const, error: 'Could not update resume summary' }
  }
}

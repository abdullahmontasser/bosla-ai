import { prisma } from '@/lib/prisma'
import { Prisma, type Application, type ApplicationStatus } from '@prisma/client'
import {
  CreateApplicationSchema,
  UpdateApplicationDetailsSchema,
  UpdateApplicationStageSchema,
  type CreateApplicationInput,
  type UpdateApplicationDetailsInput,
  type UpdateApplicationStageInput,
} from '@/lib/validations/application'
import { calculateSortOrder, DEFAULT_SORT_SPACING, needsRebalance } from '@/lib/kanban-utils'

const relations = {
  jobPosting: {
    select: {
      id: true,
      title: true,
      companyName: true,
      jobUrl: true,
      rawDescription: true,
      parsedSkills: true,
    },
  },
  tailoredResume: {
    select: {
      id: true,
      userId: true,
      jobPostingId: true,
      atsScore: true,
      atsBreakdown: true,
      outreachMessage: true,
    },
  },
} satisfies Prisma.ApplicationInclude

type RelatedApplication = Prisma.ApplicationGetPayload<{ include: typeof relations }>
export type ApplicationWithRelations = Application & {
  jobPosting: Omit<RelatedApplication['jobPosting'], 'parsedSkills'> & { parsedSkills?: string[] }
  tailoredResume: {
    id: string
    atsScore: number | null
    atsBreakdown: unknown
    outreachMessage: unknown
  } | null
}

export type KanbanCardItem = ApplicationWithRelations
export type KanbanBoardGrouped = Record<ApplicationStatus, ApplicationWithRelations[]>

function ownedCard(userId: string) {
  return { userId, jobPosting: { userId } }
}

const unavailable = 'Application or linked record is unavailable.'
const duplicate = 'An application card already exists for this job posting.'
const cardOrder = [
  { sortOrder: 'asc' },
  { createdAt: 'asc' },
] satisfies Prisma.ApplicationOrderByWithRelationInput[]

export function projectApplicationResume<
  T extends Application,
  R extends { userId: string; jobPostingId: string },
>(application: T, resume: R | null) {
  const owned =
    resume &&
    resume.userId === application.userId &&
    resume.jobPostingId === application.jobPostingId
      ? resume
      : null
  return { ...application, tailoredResumeId: owned ? application.tailoredResumeId : null }
}

function projectCard({ tailoredResume, ...card }: RelatedApplication): ApplicationWithRelations {
  const projected = projectApplicationResume(card, tailoredResume)
  const visible =
    projected.tailoredResumeId && tailoredResume
      ? {
          id: tailoredResume.id,
          atsScore: tailoredResume.atsScore,
          atsBreakdown: tailoredResume.atsBreakdown,
          outreachMessage: tailoredResume.outreachMessage,
        }
      : null
  return { ...projected, tailoredResume: visible }
}

async function trackerTransaction<T>(write: (db: Prisma.TransactionClient) => Promise<T>) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await prisma.$transaction(write, { isolationLevel: 'Serializable' })
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError)) throw error
      if (error.code === 'P2034' && attempt < 3) continue
      if (error.code === 'P2002') throw new Error(duplicate)
      if (error.code === 'P2025' || error.code === 'P2003') throw new Error(unavailable)
      throw new Error('Could not save application.')
    }
  }
}

export async function getApplications(userId: string): Promise<ApplicationWithRelations[]> {
  const applications = await prisma.$transaction(
    (db) =>
      db.application.findMany({
        where: ownedCard(userId),
        orderBy: cardOrder,
        include: relations,
      }),
    { isolationLevel: 'RepeatableRead' },
  )
  return applications.map(projectCard)
}

export async function getKanbanBoard(userId: string): Promise<KanbanBoardGrouped> {
  const board: KanbanBoardGrouped = {
    SAVED: [],
    APPLIED: [],
    INTERVIEWING: [],
    OFFER: [],
    REJECTED: [],
  }
  for (const card of await getApplications(userId)) board[card.status].push(card)
  return board
}

async function lastCard(db: Prisma.TransactionClient, userId: string, status: ApplicationStatus) {
  return db.application.findFirst({
    where: { ...ownedCard(userId), status },
    orderBy: { sortOrder: 'desc' },
    select: { sortOrder: true },
  })
}

export async function createApplication(userId: string, input: CreateApplicationInput) {
  const data = CreateApplicationSchema.parse(input)
  if (!data.jobPostingId && data.tailoredResumeId) throw new Error(unavailable)

  return trackerTransaction(async (db) => {
    let jobPostingId = data.jobPostingId
    if (jobPostingId) {
      const posting = await db.jobPosting.findUnique({
        where: { id: jobPostingId, userId },
        select: { id: true },
      })
      if (!posting) throw new Error(unavailable)
      if (data.tailoredResumeId) {
        const resume = await db.tailoredResume.findUnique({
          where: { id: data.tailoredResumeId, userId, jobPostingId },
          select: { id: true },
        })
        if (!resume) throw new Error(unavailable)
      }
      const existing = await db.application.findUnique({
        where: { userId_jobPostingId: { userId, jobPostingId } },
        select: { id: true },
      })
      if (existing) throw new Error(duplicate)
    } else {
      const posting = await db.jobPosting.create({
        data: {
          userId,
          title: data.title!,
          companyName: data.companyName!,
          jobUrl: data.jobUrl || null,
          rawDescription: data.rawDescription || data.title!,
          parsedSkills: [],
        },
      })
      jobPostingId = posting.id
    }

    const status = data.status || 'SAVED'
    const last = await lastCard(db, userId, status)
    const step = last && last.sortOrder < 100 ? 1 : DEFAULT_SORT_SPACING
    const created = await db.application.create({
      data: {
        userId,
        jobPostingId,
        status,
        tailoredResumeId: data.tailoredResumeId || null,
        sortOrder: (last?.sortOrder ?? 0) + step,
        notes: data.notes || null,
      },
      include: relations,
    })
    return projectCard(created)
  })
}

export async function updateApplicationStatusAndOrder(
  userId: string,
  applicationId: string,
  status: ApplicationStatus,
  sortOrder?: number,
): Promise<ApplicationWithRelations> {
  return trackerTransaction(async (db) => {
    const where = { id: applicationId, ...ownedCard(userId) }
    const current = await db.application.findUnique({ where })
    if (!current) throw new Error(unavailable)
    const order =
      sortOrder ?? calculateSortOrder((await lastCard(db, userId, status))?.sortOrder, null)

    const updated = await db.application.update({
      where,
      data: {
        status,
        sortOrder: order,
        appliedAt: current.appliedAt ?? (status === 'APPLIED' ? new Date() : null),
      },
      include: relations,
    })

    const column = await db.application.findMany({
      where: { ...ownedCard(userId), status },
      orderBy: cardOrder,
      select: { id: true, sortOrder: true },
    })
    if (needsRebalance(column.map((card) => card.sortOrder))) {
      for (const [index, card] of column.entries()) {
        const order = (index + 1) * DEFAULT_SORT_SPACING
        await db.application.update({
          where: { id: card.id, ...ownedCard(userId) },
          data: { sortOrder: order },
        })
        if (card.id === updated.id) updated.sortOrder = order
      }
    }
    return projectCard(updated)
  })
}

export async function updateApplicationStage(
  userId: string,
  applicationId: string,
  input: UpdateApplicationStageInput,
): Promise<ApplicationWithRelations> {
  const { status, targetSortOrder, notes } = UpdateApplicationStageSchema.parse(input)
  return trackerTransaction(async (db) => {
    const where = { id: applicationId, ...ownedCard(userId) }
    const current = await db.application.findUnique({ where })
    if (!current) throw new Error(unavailable)
    let appliedAt = current.appliedAt
    if (status === 'APPLIED' && current.status !== 'APPLIED') appliedAt = new Date()
    if (status === 'SAVED') appliedAt = null
    const updated = await db.application.update({
      where,
      data: { status, sortOrder: targetSortOrder, appliedAt, notes: notes === '' ? null : notes },
      include: relations,
    })
    return projectCard(updated)
  })
}

export async function updateApplicationDetails(
  userId: string,
  input: UpdateApplicationDetailsInput,
): Promise<ApplicationWithRelations> {
  const { applicationId, title, companyName, jobUrl, interviewDate, ...details } =
    UpdateApplicationDetailsSchema.parse(input)
  return trackerTransaction(async (db) => {
    const where = { id: applicationId, ...ownedCard(userId) }
    const current = await db.application.findUnique({ where })
    if (!current) throw new Error(unavailable)
    if (title !== undefined || companyName !== undefined || jobUrl !== undefined) {
      await db.jobPosting.update({
        where: { id: current.jobPostingId, userId },
        data: { title, companyName, jobUrl: jobUrl === '' ? null : jobUrl },
      })
    }
    const updated = await db.application.update({
      where,
      data: {
        ...details,
        compensation: details.compensation === '' ? null : details.compensation,
        location: details.location === '' ? null : details.location,
        contactName: details.contactName === '' ? null : details.contactName,
        contactEmail: details.contactEmail === '' ? null : details.contactEmail,
        notes: details.notes === '' ? null : details.notes,
        interviewDate:
          interviewDate === undefined ? undefined : interviewDate ? new Date(interviewDate) : null,
      },
      include: relations,
    })
    return projectCard(updated)
  })
}

export async function deleteApplication(userId: string, applicationId: string): Promise<boolean> {
  const result = await prisma.application.deleteMany({ where: { id: applicationId, userId } })
  return result.count > 0
}

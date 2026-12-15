import { Prisma } from '@prisma/client'
import { projectApplicationResume } from './applications'
import { prisma } from '@/lib/prisma'
import { CreateJobPostingSchema, type CreateJobPostingInput } from '@/lib/validations/job-posting'

/**
 * Creates a job posting record with raw description and parsed skill keywords.
 */
export async function createJobPosting(userId: string, input: CreateJobPostingInput) {
  const validated = CreateJobPostingSchema.parse(input)

  return prisma.jobPosting.create({
    data: {
      userId,
      title: validated.title,
      companyName: validated.companyName,
      jobUrl: validated.jobUrl || null,
      rawDescription: validated.rawDescription,
      parsedSkills: validated.parsedSkills,
    },
  })
}

/**
 * Retrieves all job postings for a given user.
 */
export async function getJobPostingsByUser(userId: string) {
  return prisma.jobPosting.findMany({
    where: {
      userId,
    },
    include: {
      _count: {
        select: {
          applications: { where: { userId } },
          tailoredResumes: { where: { userId } },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

/**
 * Retrieves a single job posting by ID, strictly scoped to userId.
 */
export async function getJobPostingById(userId: string, jobPostingId: string) {
  const posting = await prisma.$transaction(
    (db) =>
      db.jobPosting.findFirst({
        where: { id: jobPostingId, userId },
        include: {
          applications: {
            where: { userId },
            include: { tailoredResume: { select: { userId: true, jobPostingId: true } } },
          },
          tailoredResumes: {
            where: { userId },
            select: { id: true, title: true, atsScore: true, createdAt: true },
          },
        },
      }),
    { isolationLevel: 'RepeatableRead' },
  )
  if (!posting) return null
  return {
    ...posting,
    applications: posting.applications.map(({ tailoredResume, ...application }) =>
      projectApplicationResume(application, tailoredResume),
    ),
  }
}

/**
 * Deletes a job posting, strictly scoped to userId.
 * Rejects deletion if active applications link to this job posting (AC-8).
 */
export async function deleteJobPosting(userId: string, jobPostingId: string) {
  try {
    const result = await prisma.jobPosting.deleteMany({ where: { id: jobPostingId, userId } })
    return result.count > 0
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      throw new Error('This job posting is in use and could not be deleted.')
    }
    throw error
  }
}

/**
 * Upserts a job posting by userId, title, and companyName (case-insensitive deduplication).
 * If a posting exists for this user and company/role, updates its description.
 * Otherwise creates a new job posting.
 */
export async function upsertJobPosting(
  userId: string,
  data: {
    title: string
    companyName: string
    rawDescription: string
    parsedSkills?: string[]
  },
) {
  const normalizedTitle = data.title.trim()
  const normalizedCompany = data.companyName.trim()

  const existing = await prisma.jobPosting.findFirst({
    where: {
      userId,
      title: { equals: normalizedTitle, mode: 'insensitive' },
      companyName: { equals: normalizedCompany, mode: 'insensitive' },
    },
  })

  if (existing) {
    return prisma.jobPosting.update({
      where: { id: existing.id },
      data: {
        rawDescription: data.rawDescription,
        updatedAt: new Date(),
      },
    })
  }

  return prisma.jobPosting.create({
    data: {
      userId,
      title: normalizedTitle,
      companyName: normalizedCompany,
      rawDescription: data.rawDescription,
      parsedSkills: data.parsedSkills || [],
    },
  })
}

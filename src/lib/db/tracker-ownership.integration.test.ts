import { randomUUID } from 'node:crypto'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { prisma } from '@/lib/prisma'
import {
  createApplication,
  getApplications,
  updateApplicationDetails,
  deleteApplication,
} from '@/app/actions/application-actions'
import { moveAgentApplication } from '@/app/actions/agent-actions'
import { deleteJobPosting, getJobPostingById, getJobPostingsByUser } from './job-postings'

const { integrationUrl, session } = vi.hoisted(() => {
  const integrationUrl = process.env.BOSLA_TEST_DATABASE_URL
  if (integrationUrl) process.env.DATABASE_URL = integrationUrl
  return { integrationUrl, session: { user: { id: '' } } }
})
vi.mock('@/auth', () => ({ auth: async () => session }))

const accounts: string[] = []

async function account() {
  const user = await prisma.user.create({ data: { email: `tracker-${randomUUID()}@example.test` } })
  accounts.push(user.id)
  return user.id
}

function posting(userId: string) {
  return prisma.jobPosting.create({
    data: {
      userId,
      title: 'Role fixture',
      companyName: 'Company fixture',
      rawDescription: 'Synthetic description',
      parsedSkills: [],
    },
  })
}

describe.skipIf(!integrationUrl)('tracker isolation on disposable PostgreSQL', () => {
  afterAll(async () => {
    await prisma.application.deleteMany({ where: { userId: { in: accounts } } })
    await prisma.user.deleteMany({ where: { id: { in: accounts } } })
    await prisma.$disconnect()
  })

  it('guards create, edit, move, posting views, and owner deletion of legacy cards', async () => {
    const owner = await account()
    const other = await account()
    session.user.id = owner
    const owned = await posting(owner)
    const foreign = await posting(other)
    const otherOwned = await posting(owner)
    const profile = await prisma.profile.create({
      data: { userId: other, language: 'EN', fullName: 'Fixture' },
    })
    const foreignResume = await prisma.tailoredResume.create({
      data: {
        userId: other,
        profileId: profile.id,
        jobPostingId: foreign.id,
        title: 'Resume fixture',
        tailoredContent: {},
        missingSkills: [],
      },
    })
    const ownerProfile = await prisma.profile.create({
      data: { userId: owner, language: 'EN', fullName: 'Fixture' },
    })
    const wrongResume = await prisma.tailoredResume.create({
      data: {
        userId: owner,
        profileId: ownerProfile.id,
        jobPostingId: otherOwned.id,
        title: 'Resume fixture',
        tailoredContent: {},
        missingSkills: [],
      },
    })

    const denyPosting = await createApplication({ jobPostingId: foreign.id })
    const denyResume = await createApplication({
      jobPostingId: owned.id,
      tailoredResumeId: foreignResume.id,
    })
    expect(denyPosting.success).toBe(false)
    expect(denyResume).toEqual(denyPosting)
    expect(
      await createApplication({ jobPostingId: owned.id, tailoredResumeId: wrongResume.id }),
    ).toEqual(denyPosting)
    expect(
      await createApplication({
        title: 'Quick add',
        companyName: 'Fixture',
        tailoredResumeId: wrongResume.id,
      }),
    ).toEqual(denyPosting)
    expect(await prisma.jobPosting.count({ where: { userId: owner } })).toBe(2)

    const outcomes = await Promise.all([
      createApplication({ jobPostingId: owned.id }),
      createApplication({ jobPostingId: owned.id }),
    ])
    expect(outcomes.filter((result) => result.success)).toHaveLength(1)
    const card = outcomes.find((result) => result.success)?.application
    expect(card).toBeDefined()

    await prisma.application.update({
      where: { id: card!.id },
      data: { tailoredResumeId: foreignResume.id },
    })
    const legacy = await prisma.application.create({
      data: { userId: owner, jobPostingId: foreign.id, sortOrder: 9000 },
    })
    const visible = await getApplications()
    expect(visible.applications).toHaveLength(1)
    expect(visible.applications[0]).toMatchObject({ tailoredResumeId: null, tailoredResume: null })
    expect((await getJobPostingById(owner, owned.id))?.applications[0].tailoredResumeId).toBeNull()
    expect((await getJobPostingsByUser(other))[0]._count.applications).toBe(0)
    expect(
      await updateApplicationDetails({ applicationId: legacy.id, title: 'Denied edit' }),
    ).toMatchObject({ success: false })
    expect(await moveAgentApplication(legacy.id, 'APPLIED')).toMatchObject({ success: false })
    expect((await prisma.jobPosting.findUniqueOrThrow({ where: { id: foreign.id } })).title).toBe(
      'Role fixture',
    )
    expect(await deleteJobPosting(other, foreign.id).catch((error: Error) => error.message)).toBe(
      'This job posting is in use and could not be deleted.',
    )

    const moved = await moveAgentApplication(card!.id, 'APPLIED')
    expect(moved).toMatchObject({
      success: true,
      application: { status: 'APPLIED', tailoredResumeId: null, tailoredResume: null },
    })
    expect(
      await updateApplicationDetails({ applicationId: card!.id, title: 'Edited fixture' }),
    ).toMatchObject({ success: true })
    expect(await deleteApplication(legacy.id)).toEqual({ success: true })
    expect(await deleteApplication(card!.id)).toEqual({ success: true })
  })
})

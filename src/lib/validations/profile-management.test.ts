import { describe, it, expect } from 'vitest'
import {
  IdentityUpdateInputSchema,
  WorkExperienceCreateSchema,
  EducationCreateSchema,
  SkillCreateSchema,
  ProjectCreateSchema,
  ReorderInputSchema,
} from './profile'

describe('Profile Validation Schemas (covers: AC-2, AC-4, AC-5)', () => {
  describe('IdentityUpdateInputSchema (AC-4)', () => {
    it('validates required profileId and fullName', () => {
      const valid = {
        profileId: 'prof_123',
        fullName: 'Sara Al-Mansoor',
        headline: 'Staff Platform Engineer',
        summary: 'Experienced builder...',
        email: 'sara@example.com',
        phone: '+966500000000',
        location: 'Riyadh, KSA',
        websiteUrl: 'https://sara.dev',
        linkedinUrl: 'https://linkedin.com/in/sara',
        githubUrl: 'https://github.com/sara',
      }
      const res = IdentityUpdateInputSchema.safeParse(valid)
      expect(res.success).toBe(true)
    })

    it('fails if fullName is blank', () => {
      const invalid = {
        profileId: 'prof_123',
        fullName: '   ',
      }
      const res = IdentityUpdateInputSchema.safeParse(invalid)
      expect(res.success).toBe(false)
    })

    it('fails if invalid email format is provided', () => {
      const invalid = {
        profileId: 'prof_123',
        fullName: 'Sara Al-Mansoor',
        email: 'not-an-email',
      }
      const res = IdentityUpdateInputSchema.safeParse(invalid)
      expect(res.success).toBe(false)
    })

    it('fails if invalid URL is provided', () => {
      const invalid = {
        profileId: 'prof_123',
        fullName: 'Sara Al-Mansoor',
        websiteUrl: 'htt//invalid-url',
      }
      const res = IdentityUpdateInputSchema.safeParse(invalid)
      expect(res.success).toBe(false)
    })
  })

  describe('Section Item Schemas (AC-5)', () => {
    it('validates WorkExperienceCreateSchema', () => {
      const res = WorkExperienceCreateSchema.safeParse({
        profileId: 'prof_1',
        companyName: 'Acme Technologies',
        jobTitle: 'Senior Backend Engineer',
        startDate: '2023-01-01',
        isCurrent: true,
        bullets: ['Designed microservices architecture', 'Led team of 5'],
      })
      expect(res.success).toBe(true)
    })

    it('validates EducationCreateSchema', () => {
      const res = EducationCreateSchema.safeParse({
        profileId: 'prof_1',
        institution: 'King Saud University',
        degree: 'B.S. in Computer Science',
        startDate: '2018-09-01',
        endDate: '2022-06-01',
        grade: '3.9/4.0',
      })
      expect(res.success).toBe(true)
    })

    it('validates SkillCreateSchema', () => {
      const res = SkillCreateSchema.safeParse({
        profileId: 'prof_1',
        name: 'TypeScript',
        category: 'Languages',
      })
      expect(res.success).toBe(true)
    })

    it('validates ProjectCreateSchema', () => {
      const res = ProjectCreateSchema.safeParse({
        profileId: 'prof_1',
        name: 'Open ATS Engine',
        description: 'Semantic vector-based ATS matching engine',
        technologies: ['Next.js', 'PostgreSQL', 'Prisma'],
        url: 'https://github.com/example/ats',
      })
      expect(res.success).toBe(true)
    })

    it('validates ReorderInputSchema', () => {
      const res = ReorderInputSchema.safeParse({
        section: 'experiences',
        itemIds: ['exp_3', 'exp_1', 'exp_2'],
      })
      expect(res.success).toBe(true)
    })

    it('rejects invalid section in ReorderInputSchema', () => {
      const res = ReorderInputSchema.safeParse({
        section: 'unknown_section',
        itemIds: ['item_1'],
      })
      expect(res.success).toBe(false)
    })
  })
})

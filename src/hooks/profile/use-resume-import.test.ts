// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { parseResumeAction, commitParsedResumeAction } from '@/app/actions/resume-actions'
import { categorizeSkillsAction } from '@/app/actions/skills-actions'
import { ParsedResumePayloadSchema } from '@/lib/validations/parsed-resume'
import { useResumeImport } from './use-resume-import'

vi.mock('@/app/actions/resume-actions', () => ({
  parseResumeAction: vi.fn(),
  commitParsedResumeAction: vi.fn(),
}))
vi.mock('@/app/actions/skills-actions', () => ({ categorizeSkillsAction: vi.fn() }))

const file = new File(['test'], 'cv.docx')
const data = ParsedResumePayloadSchema.parse({ fullName: 'Ada', skills: ['Excel'], language: 'EN' })
const props = {
  isOpen: true,
  onClose: vi.fn(),
  onImportSuccess: vi.fn(),
  profileId: 'p',
  lang: 'en',
  profileLanguage: 'AR' as const,
}
beforeEach(() => {
  vi.resetAllMocks()
  vi.useFakeTimers()
  vi.mocked(parseResumeAction).mockResolvedValue({ success: true, parsedResumeId: 'parsed', data })
  vi.mocked(commitParsedResumeAction).mockResolvedValue({ success: true, profileId: 'p' })
})
afterEach(() => {
  vi.useRealTimers()
})

it('validates before extraction and allows retry after extraction failure', async () => {
  const { result } = renderHook(() => useResumeImport(props))
  act(() => result.current.upload(new File([''], 'cv.txt')))
  expect(result.current.error).toContain('Unsupported')
  const big = new File([''], 'cv.pdf')
  Object.defineProperty(big, 'size', { value: 10 * 1024 * 1024 + 1 })
  act(() => result.current.upload(big))
  expect(result.current.error).toContain('10MB')
  expect(parseResumeAction).not.toHaveBeenCalled()
  vi.mocked(parseResumeAction).mockRejectedValueOnce(new Error('parse error'))
  await act(() => result.current.upload(file))
  expect(result.current.error).toBe('parse error')
  await act(() => result.current.upload(file))
  expect(result.current.draft?.data).toEqual(data)
  expect(vi.mocked(parseResumeAction).mock.calls[1][0].get('file')).toBe(file)
})

it('uses the profile language for suggestions while keeping the parsed language and draft through failures', async () => {
  const { result } = renderHook(() => useResumeImport(props))
  await act(() => result.current.upload(file))
  vi.mocked(categorizeSkillsAction).mockResolvedValue({
    success: true,
    categorized: [{ name: 'Excel', category: 'برامج' }],
  })
  await act(() => result.current.skills.categorize())
  expect(categorizeSkillsAction).toHaveBeenCalledWith({ lang: 'AR', skills: ['Excel'] })
  act(() => result.current.update({ fullName: 'Grace' }))
  vi.mocked(commitParsedResumeAction).mockRejectedValueOnce(new Error('retry'))
  await act(() => result.current.commit())
  expect(result.current.error).toBe('retry')
  expect(result.current.draft?.data.fullName).toBe('Grace')
  expect(commitParsedResumeAction).toHaveBeenCalledWith({
    targetProfileId: 'p',
    parsedResumeId: 'parsed',
    editedData: {
      ...data,
      fullName: 'Grace',
      rawMetadata: { skillCategories: { Excel: 'برامج' } },
    },
    mergeConfig: {
      personalInfo: 'replace',
      experiences: 'replace',
      educations: 'replace',
      projects: 'replace',
      skills: 'append',
    },
  })
  await act(async () => {
    const pending = result.current.commit()
    result.current.close()
    result.current.commit()
    await pending
  })
  expect(commitParsedResumeAction).toHaveBeenCalledTimes(2)
  act(() => {
    vi.advanceTimersByTime(1099)
  })
  expect(props.onClose).not.toHaveBeenCalled()
  act(() => {
    vi.advanceTimersByTime(5000)
  })
  expect(props.onImportSuccess).toHaveBeenCalledTimes(1)
  expect(props.onClose).toHaveBeenCalledTimes(1)
})

it('resets review choices and cancels delayed callbacks on unmount', async () => {
  const { result, unmount } = renderHook(() => useResumeImport(props))
  await act(() => result.current.upload(file))
  act(() => {
    result.current.setMergeConfig({ ...result.current.mergeConfig, skills: 'skip' })
    result.current.skills.setInput('unused')
    result.current.setStep(3)
  })
  act(() => result.current.reset())
  expect(result.current.draft).toBeUndefined()
  expect(result.current.skills.input).toBe('')
  expect(result.current.mergeConfig.skills).toBe('append')
  expect(result.current.step).toBe(0)
  await act(() => result.current.upload(file))
  await act(() => result.current.commit())
  unmount()
  vi.runAllTimers()
  expect(props.onClose).not.toHaveBeenCalled()
  expect(props.onImportSuccess).not.toHaveBeenCalled()
})

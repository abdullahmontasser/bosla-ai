// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { studioFixture } from './studioFixture'
import { useTailorEditor } from './useTailorEditor'
import { useTailorStream } from './useTailorStream'
import { useTailorPdfConfig } from './useTailorPdfConfig'
import { useTailorSkills } from './useTailorSkills'
import { useFixFeedback } from './useFixFeedback'

function setup(ar = false, arabicResume = ar) {
  const props = studioFixture()
  if (ar) props.lang = 'ar'
  if (arabicResume) props.language = 'AR'
  props.initialProfile!.educations = [{ schoolName: 'MIT', degree: 'BSc', startDate: '2011-04' }]
  props.initialProfile!.projects = [{ title: 'Compiler', technologies: ['C'], bullets: [] }]
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const revoke = vi.fn()
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:resume', revokeObjectURL: revoke })
  const filenames: string[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    filenames.push(this.download)
  })
  const { result } = renderHook(() => {
    const editor = useTailorEditor(props)
    const stream = useTailorStream(props)
    const skills = useTailorSkills(props, useFixFeedback())
    return { editor, stream, pdf: useTailorPdfConfig(props, editor, stream, skills) }
  })
  return { fetch, revoke, filenames, result }
}
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
describe('Live PDF export', () => {
  it('uses the resume language for both requests in an English workspace', async () => {
    const { fetch, result } = setup(false, true)
    fetch.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce(new Response('pdf'))
    await act(() => result.current.pdf.handleDownloadPdf())
    const payload = JSON.parse(fetch.mock.calls[0][1].body)
    expect(payload.language).toBe('AR')
    expect(payload.categorizedSkills[0].category).toMatch(/\p{Script=Arabic}/u)
    expect(fetch.mock.calls[1][0]).toContain('?lang=ar&')
  })
  it('posts edited values and retries a failed status with the persisted GET options', async () => {
    const { fetch, revoke, filenames, result } = setup()
    fetch.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce(new Response('pdf'))
    act(() => {
      const { editor, stream, pdf } = result.current
      editor.setEditableCandidateName('Alex M.!')
      editor.setCustomHeadline('Lead')
      editor.setEditableEmail('new@example.org')
      editor.setEditablePhone('123')
      editor.setEditableLocation('Cairo')
      editor.setEditableLinkedIn('in/alex')
      stream.setCustomSummary('Updated')
      stream.setExperienceBullets(['Revised'])
      pdf.setCanvasFont('mono')
      pdf.setCanvasAccentColor('#112233')
      pdf.setCanvasPageMode('1-page')
      pdf.setCanvasDensity('relaxed')
    })
    await act(() => result.current.pdf.handleDownloadPdf())
    expect(fetch.mock.calls[0][0]).toBe('/api/resumes/one/pdf')
    expect(fetch.mock.calls[0][1].method).toBe('POST')
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      templateId: 'harvard-classic',
      language: 'EN',
      fullName: 'Alex M.!',
      headline: 'Lead',
      email: 'new@example.org',
      phone: '123',
      location: 'Cairo',
      linkedinUrl: 'in/alex',
      summary: 'Updated',
      experiences: [{ bullets: [{ rewritten: 'Revised' }] }],
      categorizedSkills: expect.arrayContaining([
        expect.objectContaining({ skills: expect.arrayContaining(['TypeScript']) }),
      ]),
      educations: [{ institution: 'MIT', degree: 'BSc', startDate: '2011' }],
      projects: [{ title: 'Compiler', technologies: ['C'] }],
      fontFamily: 'mono',
      accentColor: '#112233',
      pageMode: '1-page',
      density: 'relaxed',
    })
    expect(fetch.mock.calls[1]).toEqual([
      '/api/resumes/one/pdf?lang=en&template=harvard-classic&pageMode=1-page&density=relaxed&accentColor=%23112233&fontFamily=mono',
    ])
    expect(filenames).toEqual(['Alex_M_harvard-classic.pdf'])
    expect(revoke).toHaveBeenCalledWith('blob:resume')
  })
  it('shows a localized error and releases busy state so users can retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { fetch, result } = setup(true)
    fetch
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce(new Response('pdf'))
    await act(() => result.current.pdf.handleDownloadPdf())
    expect(result.current.pdf.pdfExportError).toContain('تعذر')
    expect(result.current.pdf.isDownloadingPdf).toBe(false)
    await act(() => result.current.pdf.handleDownloadPdf())
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current.pdf.pdfExportError).toBeNull()
    expect(JSON.parse(fetch.mock.calls[2][1].body).language).toBe('AR')
  })
})

// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useStudioTransport } from './useStudioTransport'

const fetch = vi.fn()
beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'production')
  vi.stubGlobal('fetch', fetch.mockReset())
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
function setup() {
  return renderHook(() =>
    useStudioTransport({
      lang: 'ar',
      dict: {},
      initialProfile: { id: 'profile' },
      initialActiveProvider: 'OPENAI',
      resumeLanguage: 'AR',
    }),
  ).result
}
const description = 'Job posting with enough detail about the applicant and their experience'
const historyItem = {
  id: 'saved',
  jobTitle: 'Saved role',
  companyName: 'Saved employer',
  rawJobDescription: description,
  tailoredSummary: 'Saved snapshot',
}
it('validates production intake, uses the latest instructions and skills, and decodes a split UTF-8 response', async () => {
  const result = setup()
  await act(() => result.current.handleStartTailoring())
  expect(fetch).not.toHaveBeenCalled()
  expect(result.current.errorMessage).toContain('50')
  act(() => result.current.setRawJobDescription(description))
  act(() => result.current.setCustomInstructions('  حافظ على الأرقام  '))
  act(() => result.current.setExcludedSkills(['COBOL']))
  const bytes = new TextEncoder().encode('### SUMMARY\nخبرة')
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, -1))
      controller.enqueue(bytes.slice(-1))
      controller.close()
    },
  })
  fetch.mockResolvedValueOnce(
    new Response(stream, { headers: { 'x-tailored-resume-id': 'ar-42' } }),
  )
  await act(() => result.current.handleStartTailoring())
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    profileId: 'profile',
    language: 'AR',
    jobTitle: '',
    companyName: '',
    rawJobDescription: description,
    customInstructions: 'حافظ على الأرقام',
    excludedSkills: ['COBOL'],
  })
  expect(result.current.streamText).toBe('### SUMMARY\nخبرة')
  expect(result.current.tailoredResumeId).toBe('ar-42')
  expect(result.current.status).toBe('COMPLETED')
})
it('keeps partial text on stop, retries errors and ignores late chunks from aborted requests', async () => {
  const result = setup()
  act(() => result.current.setRawJobDescription(description))
  let old!: ReadableStreamDefaultController<Uint8Array>
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      old = controller
      controller.enqueue(new TextEncoder().encode('Partial'))
    },
  })
  fetch
    .mockResolvedValueOnce(new Response(stream))
    .mockResolvedValueOnce(Response.json({ error: 'Unavailable' }, { status: 503 }))
    .mockResolvedValueOnce(new Response('Retry succeeded'))
  let first!: Promise<void>
  act(() => {
    first = result.current.handleStartTailoring()
  })
  await waitFor(() => expect(result.current.streamText).toBe('Partial'))
  act(() => result.current.handleStopGeneration())
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true)
  expect(result.current.status).toBe('FAILED')
  expect(result.current.streamText).toBe('Partial')
  await act(() => result.current.handleStartTailoring())
  expect(result.current.errorMessage).toBe('Unavailable')
  await act(() => result.current.handleStartTailoring())
  old.enqueue(new TextEncoder().encode('stale'))
  old.close()
  await first
  expect(result.current.streamText).toBe('Retry succeeded')
  expect(result.current.status).toBe('COMPLETED')
  expect(result.current.errorMessage).toBeNull()
})

it('opens history during generation and ignores chunks from the previous stream', async () => {
  const result = setup()
  act(() => result.current.setRawJobDescription(description))
  let pending!: ReadableStreamDefaultController<Uint8Array>
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      pending = controller
      controller.enqueue(new TextEncoder().encode('Partial'))
    },
  })
  fetch.mockResolvedValueOnce(new Response(stream, { headers: { 'x-tailored-resume-id': 'new' } }))
  let generation!: Promise<void>
  act(() => {
    generation = result.current.handleStartTailoring()
  })
  await waitFor(() => expect(result.current.streamText).toBe('Partial'))
  act(() => result.current.handleSelectHistoryResume(historyItem))
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true)
  await act(async () => {
    pending.enqueue(new TextEncoder().encode('Late content'))
    pending.close()
    await generation
  })
  expect(result.current.tailoredResumeId).toBe(historyItem.id)
  expect(result.current.streamText).toBe(historyItem.tailoredSummary)
  expect(result.current.status).toBe('COMPLETED')
  expect(result.current.errorMessage).toBeNull()
})

it('clears intake errors on history selection and keeps updates when reopening the same resume', async () => {
  const result = setup()
  await act(() => result.current.handleStartTailoring())
  expect(result.current.errorMessage).toBeTruthy()
  act(() => result.current.handleSelectHistoryResume(historyItem))
  expect(result.current.errorMessage).toBeNull()
  expect(result.current.streamText).toBe(historyItem.tailoredSummary)
  act(() => result.current.setStreamText('Updated summary'))
  act(() => result.current.handleSelectHistoryResume(historyItem))
  expect(result.current.streamText).toBe('Updated summary')
})

// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { getTailoredResumeHistoryAction, type TailoredJobHistoryItem } from '@/app/actions/tailor'
import { studioFixture } from './studioFixture'
import { useTailorHistory } from './useTailorHistory'

vi.mock('@/app/actions/tailor', () => ({ getTailoredResumeHistoryAction: vi.fn() }))
it('ignores stale language responses and pages distinct normalized roles five at a time', async () => {
  const items: TailoredJobHistoryItem[] = Array.from({ length: 6 }, (_, i) => ({
    jobTitle: 'Role ' + i,
    companyName: 'ACME',
    id: String(i),
    createdAt: '2024-01-01',
    language: 'AR',
    rawJobDescription: 'description',
    tailoredSummary: 'summary',
    atsScore: 92,
  }))
  const duplicate = { ...items[0], jobTitle: ' role    0 ', companyName: ' acme ' }
  const get = vi.mocked(getTailoredResumeHistoryAction)
  let finish!: (value: Awaited<ReturnType<typeof get>>) => void
  get
    .mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve
      }),
    )
    .mockResolvedValueOnce({ success: true, data: [...items, duplicate] })
  const props = studioFixture()
  const { result, rerender } = renderHook(
    (language: 'AR' | 'EN') => useTailorHistory({ ...props, language }, vi.fn()),
    { initialProps: 'EN' as 'AR' | 'EN' },
  )
  rerender('AR')
  await waitFor(() => expect(result.current.historyLoading).toBe(false))
  expect(get).toHaveBeenLastCalledWith('AR')
  expect(result.current.paginatedHistory).toEqual(items.slice(0, 5))
  act(() => result.current.setHistoryPage(2))
  await act(async () => finish({ success: true, data: [] }))
  expect(result.current.paginatedHistory).toEqual(items.slice(5))
})

// @vitest-environment jsdom
import { beforeEach, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent, within } from '@testing-library/react'
import { getTailoredResumeHistoryAction } from '@/app/actions/tailor'
import { AdaptiveStudioWizard } from '../AdaptiveStudioWizard'
import { studioFixture } from '@/hooks/tailor/studioFixture'
vi.mock('@/app/actions/tailor', () => ({
  getTailoredResumeHistoryAction: vi.fn(),
}))
vi.mock('../TailorActionBar', () => ({ TailorActionBar: () => null }))
beforeEach(() => {
  localStorage.clear()
  vi.mocked(getTailoredResumeHistoryAction).mockResolvedValue({ success: true, data: [] })
})
it('keeps manual edits across agent summary updates, navigation and unrelated profile renders', () => {
  const props = studioFixture()
  const { rerender } = render(<AdaptiveStudioWizard {...props} />)
  fireEvent.click(screen.getByTitle('Click to edit bullet'))
  fireEvent.change(screen.getByDisplayValue('Original'), { target: { value: 'Manual' } })
  fireEvent.click(screen.getByText('Save'))
  fireEvent.click(screen.getByTitle('Click to edit headline'))
  fireEvent.change(screen.getByDisplayValue('Staff Full Stack Architect'), {
    target: { value: 'Edited headline' },
  })
  fireEvent.click(screen.getByText('Done'))
  fireEvent.click(screen.getByText('Compare Diff'))
  rerender(
    <AdaptiveStudioWizard
      {...props}
      initialProfile={{ ...props.initialProfile! }}
      streamText={'### SUMMARY\nAgent revision\n### BULLETS\n- Original'}
    />,
  )
  fireEvent.click(screen.getByText('Living Canvas'))
  expect(screen.getByTitle('Click to edit summary').textContent).toBe('Agent revision')
  expect(screen.getByTitle('Click to edit bullet').textContent).toContain('Manual')
  expect(screen.getByTitle('Click to edit headline').textContent).toContain('Edited headline')
})
it('restores valid stored fixes by ID and replaces stale data on a fresh stream', () => {
  const props = studioFixture()
  localStorage.setItem('tailored_bullets_one', '["Restored"]')
  localStorage.setItem('tailored_accepted_one', '[0]')
  localStorage.setItem('tailored_bullets_two', '[123]')
  const { rerender } = render(<AdaptiveStudioWizard {...props} />)
  expect(screen.getByTitle('Click to edit bullet').textContent).toContain('Restored')
  expect(screen.getByText(/AI optimization accepted/)).toBeDefined()
  rerender(<AdaptiveStudioWizard {...props} tailoredResumeId="two" />)
  expect(screen.getByTitle('Click to edit bullet').textContent).toContain('Original')
  expect(screen.queryByText(/AI optimization accepted/)).toBeNull()
  rerender(<AdaptiveStudioWizard {...props} status="GENERATING" streamText="Starting" />)
  rerender(
    <AdaptiveStudioWizard {...props} streamText={'### SUMMARY\nNew\n### BULLETS\n- Fresh'} />,
  )
  expect(screen.getByTitle('Click to edit bullet').textContent).toContain('Fresh')
})

it('restores the initially inactive resume and preserves edits on reselection', async () => {
  const props = studioFixture()
  const item = {
    id: props.tailoredResumeId!,
    jobTitle: props.jobTitle,
    companyName: props.companyName,
    rawJobDescription: props.rawJobDescription,
    tailoredSummary: props.streamText,
    atsScore: props.atsScore,
    language: props.language,
    createdAt: '2024-01-01',
  }
  vi.mocked(getTailoredResumeHistoryAction).mockResolvedValue({ success: true, data: [item] })
  localStorage.setItem('tailored_bullets_one', '["Restored bullet"]')
  const onSelectHistoryResume = vi.fn()
  const { rerender } = render(
    <AdaptiveStudioWizard
      {...props}
      status="IDLE"
      streamText=""
      onSelectHistoryResume={onSelectHistoryResume}
    />,
  )
  const historyItem = await screen.findByText('Open Tailored Resume')
  act(() => {
    fireEvent.click(historyItem)
    rerender(<AdaptiveStudioWizard {...props} onSelectHistoryResume={onSelectHistoryResume} />)
  })
  expect(onSelectHistoryResume).toHaveBeenCalledWith(item)
  expect(screen.getByTitle('Click to edit bullet').textContent).toContain('Restored bullet')
  fireEvent.click(screen.getByTitle('Click to edit summary'))
  fireEvent.change(screen.getByDisplayValue('Initial'), { target: { value: 'Manual summary' } })
  fireEvent.click(screen.getByText('Done'))
  fireEvent.click(screen.getByRole('button', { name: 'Back to Job Brief' }))
  fireEvent.click(screen.getByText('Open Tailored Resume'))
  expect(onSelectHistoryResume).toHaveBeenCalledTimes(2)
  expect(screen.getByTitle('Click to edit summary').textContent).toBe('Manual summary')
})

it('surfaces quick export failures in the active step so the same button can retry', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const logger = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    render(<AdaptiveStudioWizard {...studioFixture()} />)
    const download = screen.getByRole('button', { name: 'Export PDF' })
    fireEvent.click(download)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveProperty(
      'textContent',
      expect.stringContaining('Failed to generate vector PDF'),
    )
    expect(download).toHaveProperty('disabled', false)
    fireEvent.click(within(alert).getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByRole('alert')).toBeNull()
  } finally {
    logger.mockRestore()
    vi.unstubAllGlobals()
  }
})

// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ExperienceCard } from '../ExperienceCard'

const first = {
  id: 'one',
  companyName: 'Bosla',
  jobTitle: 'Engineer',
  startDate: '2024-02-01',
  endDate: '2024-05-01',
  isCurrent: false,
  bullets: ['Built tools'],
  sortOrder: 0,
}
const second = { ...first, id: 'two', sortOrder: 1 }
const request = vi.fn()
function setup(lang = 'en') {
  vi.stubGlobal('fetch', request)
  const onExperiencesChange = vi.fn()
  render(
    <ExperienceCard
      profileId="p"
      lang={lang}
      experiences={[first, second]}
      onExperiencesChange={onExperiencesChange}
    />,
  )
  return onExperiencesChange
}
function click(name: string) {
  fireEvent.click(screen.getAllByRole('button', { name })[0])
}
function change(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
afterEach(() => {
  vi.unstubAllGlobals()
  request.mockReset()
})

it('validates dates then creates a current role with trimmed bullets', async () => {
  const notify = setup()
  click('Add Experience')
  change(/Job Title/, ' Lead ')
  change(/Company Name/, ' Bosla ')
  change(/Start Date/, '2025-02-01')
  change(/End Date/, '2024-01-01')
  click('Save Experience')
  expect(screen.getByRole('alert').textContent).toContain('End date')
  expect(request).not.toHaveBeenCalled()
  fireEvent.click(screen.getByLabelText('I currently work here'))
  change(/Point 1/, ' Improved speed ')
  click('Add point')
  click('Delete point')
  change(/Point 1/, ' Delivered ')
  const experience = { ...first, id: 'new' }
  request.mockResolvedValueOnce(Response.json({ experience }))
  click('Save Experience')
  await waitFor(() => expect(notify).toHaveBeenCalledWith([first, second, experience]))
  const [url, init] = request.mock.calls[0]
  expect(url).toBe('/api/profile/experiences')
  expect(init.method).toBe('POST')
  expect(JSON.parse(init.body)).toEqual({
    profileId: 'p',
    jobTitle: 'Lead',
    companyName: 'Bosla',
    location: '',
    startDate: '2025-02-01T00:00:00.000Z',
    isCurrent: true,
    endDate: null,
    bullets: ['Delivered'],
    sortOrder: 2,
  })
})

it('retains edits until PUT succeeds', async () => {
  const notify = setup()
  click('Edit experience')
  change(/Job Title/, 'Senior')
  request.mockResolvedValueOnce(Response.json({ error: 'Try again' }, { status: 400 }))
  click('Save Experience')
  expect((await screen.findByRole('alert')).textContent).toBe('Try again')
  expect(screen.getByDisplayValue('Senior')).toBeDefined()
  expect(notify).not.toHaveBeenCalled()
  const experience = { ...first, jobTitle: 'Senior' }
  request.mockResolvedValueOnce(Response.json({ experience }))
  click('Save Experience')
  await waitFor(() => expect(notify).toHaveBeenCalledWith([experience, second]))
  expect(request).toHaveBeenCalledWith(
    '/api/profile/experiences/one',
    expect.objectContaining({ method: 'PUT' }),
  )
  const body = JSON.parse(request.mock.calls[1][1].body)
  expect(body).not.toHaveProperty('profileId')
  expect(body).not.toHaveProperty('sortOrder')
})

it.each(['http', 'network'])('restores previous order after a %s error', async (mode) => {
  const notify = setup('ar')
  if (mode === 'http') request.mockResolvedValueOnce({ ok: false })
  else request.mockRejectedValueOnce(new Error('offline'))
  click('تحريك لأسفل')
  expect(notify).toHaveBeenNthCalledWith(1, [second, first])
  expect(request).toHaveBeenCalledWith(
    '/api/profile/reorder',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ section: 'experiences', itemIds: ['two', 'one'] }),
    }),
  )
  expect((await screen.findByRole('alert')).textContent).toContain('ترتيب')
  expect(notify).toHaveBeenNthCalledWith(2, [first, second])
})

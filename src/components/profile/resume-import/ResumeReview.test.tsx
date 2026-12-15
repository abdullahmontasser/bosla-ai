// @vitest-environment jsdom
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ImportResumeModal } from '../ImportResumeModal'
import { parseResumeAction, commitParsedResumeAction } from '@/app/actions/resume-actions'
import { ParsedResumePayloadSchema } from '@/lib/validations/parsed-resume'

vi.mock('@/app/actions/resume-actions', () => ({
  parseResumeAction: vi.fn(),
  commitParsedResumeAction: vi.fn(),
}))
vi.mock('@/app/actions/skills-actions', () => ({ categorizeSkillsAction: vi.fn() }))

const props = {
  isOpen: true,
  lang: 'en',
  profileId: 'p',
  onClose: vi.fn(),
  onImportSuccess: vi.fn(),
}
const data = ParsedResumePayloadSchema.parse({ fullName: 'Ada' })
function upload() {
  fireEvent.drop(screen.getByText(/Drop your resume/), {
    dataTransfer: { files: [new File(['pdf'], 'cv.pdf')] },
  })
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function change(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

it('submits changes from all five editors and their individual merge choices', async () => {
  vi.mocked(parseResumeAction).mockResolvedValueOnce({ success: true, parsedResumeId: 'r', data })
  vi.mocked(commitParsedResumeAction).mockResolvedValueOnce({ success: true, profileId: 'p' })
  render(<ImportResumeModal {...props} />)
  upload()
  await screen.findByDisplayValue('Ada')
  change(/Full Name/, 'Grace')
  click('Skip')
  click('Next: Experience')
  click('Append')
  click('Add work experience')
  change(/Job Title/, 'Engineer')
  change(/Accomplishment Bullet/, 'Built compilers')
  click('Next: Education')
  click('Add education record')
  change(/Degree/, 'BSc')
  click('Next: Skills')
  click('Replace')
  change(/New skill/, ' COBOL ')
  click('Add')
  click('Next: Projects')
  click('Add project record')
  change(/Project Name/, 'Compiler')
  change(/Technologies/, 'COBOL، C')
  click('Back')
  expect(screen.getByText('COBOL')).toBeDefined()
  click('Projects')
  click('Finish & Sync to Profile')
  await waitFor(() =>
    expect(commitParsedResumeAction).toHaveBeenCalledWith({
      parsedResumeId: 'r',
      targetProfileId: 'p',
      mergeConfig: {
        personalInfo: 'skip',
        experiences: 'append',
        educations: 'replace',
        skills: 'replace',
        projects: 'replace',
      },
      editedData: expect.objectContaining({
        fullName: 'Grace',
        experiences: [
          expect.objectContaining({ jobTitle: 'Engineer', bullets: ['Built compilers'] }),
        ],
        educations: [expect.objectContaining({ degree: 'BSc' })],
        skills: ['COBOL'],
        projects: [expect.objectContaining({ name: 'Compiler', technologies: ['COBOL', 'C'] })],
      }),
    }),
  )
})

it('blocks dismissal during parsing and isolates a late response after reopen', async () => {
  let resolve!: (result: Awaited<ReturnType<typeof parseResumeAction>>) => void
  vi.mocked(parseResumeAction).mockReturnValueOnce(
    new Promise((done) => {
      resolve = done
    }),
  )
  const { rerender } = render(<ImportResumeModal {...props} />)
  upload()
  fireEvent.keyDown(document, { key: 'Escape' })
  click('Close')
  expect(props.onClose).not.toHaveBeenCalled()
  rerender(<ImportResumeModal {...props} isOpen={false} />)
  rerender(<ImportResumeModal {...props} />)
  await act(async () => resolve({ success: true, parsedResumeId: 'stale', data }))
  expect(screen.getByText(/Drop your resume/)).toBeDefined()
  expect(screen.queryByDisplayValue('Ada')).toBeNull()
})

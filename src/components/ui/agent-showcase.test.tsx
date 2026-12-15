// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AgentShowcase } from './agent-showcase'

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const state = (id: string) => screen.getByTestId(id).dataset.status
const badge = 'agent-tool-step-badge'
const banner = 'hitl-approval-banner'
const fact = 'memory-fact-pill'

it('retries a failed tool, applies only the approved draft and restores the initial summary', () => {
  render(<AgentShowcase locale="en" />)
  click('Tool error')
  expect(state(badge)).toBe('failed')
  expect(screen.getByRole('alert')).toBeDefined()
  click('Retry tool call')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(state(badge)).toBe('awaiting_approval')
  click('Reject')
  expect(state(banner)).toBe('rejected')
  click('Close Copilot')
  expect(screen.getByText('Backend engineer')).toBeDefined()
  click('Propose edit')
  click('Approve & Apply')
  expect(state(banner)).toBe('approved')
  expect(state(badge)).toBe('completed')
  click('Close Copilot')
  expect(screen.getByText('Backend engineer specializing in APIs')).toBeDefined()
  click('Reset')
  expect(screen.getByText('Backend engineer')).toBeDefined()
  click('Open Bosla Copilot')
  expect(screen.queryByTestId(banner)).toBeNull()
})

it('edits, accepts and dismisses localized memory facts', () => {
  render(<AgentShowcase locale="ar" />)
  click('اقتراح معلومة')
  expect(state(fact)).toBe('pending')
  click('تعديل')
  fireEvent.change(screen.getByLabelText('تعديل القيمة'), { target: { value: 'SQL' } })
  click('حفظ')
  click('حفظ')
  expect(state(fact)).toBe('accepted')
  expect(screen.getByText('SQL')).toBeDefined()
  click('إغلاق المساعد')
  click('اقتراح معلومة')
  click('تجاهل')
  expect(state(fact)).toBe('rejected')
})

it.each([
  ['Idle', 'idle'],
  ['Run tool', 'calling'],
])('stops the %s scenario', (name, status) => {
  render(<AgentShowcase locale="en" />)
  click(name)
  expect(state(badge)).toBe(status)
  click('Stop')
  expect(screen.queryByTestId(badge)).toBeNull()
})

it('can recover from fixture save failures and clear the conversation', () => {
  render(<AgentShowcase locale="en" />)
  click('Saving')
  expect((screen.getByRole('button', { name: 'Reject' }) as HTMLButtonElement).disabled).toBe(true)
  click('Clear chat')
  click('Close Copilot')
  click('Save error')
  expect(screen.getAllByText('Save failed. Try again.')).toHaveLength(2)
  click('Approve & Apply')
  click('Accept')
  expect(screen.queryByText('Save failed. Try again.')).toBeNull()
})

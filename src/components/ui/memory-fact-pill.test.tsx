// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import * as React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryFactPill } from './memory-fact-pill'
import type { MemoryFact } from '@/types/agent'

describe('MemoryFactPill primitive (covers: AC-4, AC-6)', () => {
  const mockFact: MemoryFact = {
    id: 'fact_1',
    category: 'skill',
    key: 'Cloud Architecture',
    value: 'AWS CDK & Kubernetes',
    status: 'pending',
    createdAt: new Date().toISOString(),
  }

  it('renders category badge, key, and value with bdi isolation', () => {
    const onAccept = vi.fn()
    const onDismiss = vi.fn()

    render(<MemoryFactPill fact={mockFact} locale="en" onAccept={onAccept} onDismiss={onDismiss} />)

    expect(screen.getByText('Skill')).toBeDefined()
    expect(screen.getByText('Cloud Architecture:')).toBeDefined()
    expect(screen.getByText('AWS CDK & Kubernetes')).toBeDefined()
  })

  it('supports inline editing with non-empty validation', () => {
    const onEdit = vi.fn()
    const onAccept = vi.fn()
    const onDismiss = vi.fn()

    render(
      <MemoryFactPill
        fact={mockFact}
        locale="en"
        onAccept={onAccept}
        onDismiss={onDismiss}
        onEdit={onEdit}
      />,
    )

    // Click edit button
    const editBtn = screen.getByRole('button', { name: /edit/i })
    fireEvent.click(editBtn)

    const input = screen.getByRole('textbox')
    expect(input).toBeDefined()
    expect((input as HTMLInputElement).value).toBe('AWS CDK & Kubernetes')

    // Try to clear and save empty value -> validation error
    fireEvent.change(input, { target: { value: '   ' } })
    const saveBtn = screen.getByRole('button', { name: /save/i })
    fireEvent.click(saveBtn)

    expect(onEdit).not.toHaveBeenCalled()
    expect(screen.getByText(/value cannot be empty/i)).toBeDefined()

    // Type valid updated value
    fireEvent.change(input, { target: { value: 'Terraform & Docker' } })
    fireEvent.click(saveBtn)

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onEdit).toHaveBeenCalledWith('fact_1', 'Terraform & Docker')
  })

  it('invokes onAccept and onDismiss callbacks', () => {
    const onAccept = vi.fn()
    const onDismiss = vi.fn()

    render(<MemoryFactPill fact={mockFact} locale="en" onAccept={onAccept} onDismiss={onDismiss} />)

    const acceptBtn = screen.getByRole('button', { name: /accept/i })
    fireEvent.click(acceptBtn)
    expect(onAccept).toHaveBeenCalledWith('fact_1')

    const dismissBtn = screen.getByRole('button', { name: /dismiss/i })
    fireEvent.click(dismissBtn)
    expect(onDismiss).toHaveBeenCalledWith('fact_1')
  })

  it('renders accepted and rejected states properly', () => {
    const { rerender } = render(
      <MemoryFactPill
        fact={{ ...mockFact, status: 'accepted' }}
        locale="en"
        onAccept={vi.fn()}
        onDismiss={vi.fn()}
      />,
    )

    expect(screen.getByText('Saved')).toBeDefined()

    rerender(
      <MemoryFactPill
        fact={{ ...mockFact, status: 'rejected' }}
        locale="en"
        onAccept={vi.fn()}
        onDismiss={vi.fn()}
      />,
    )

    const pill = screen.getByTestId('memory-fact-pill')
    expect(pill.getAttribute('data-status')).toBe('rejected')
    expect(pill.className).toContain('line-through')
  })

  it('renders localized category in Arabic', () => {
    render(
      <MemoryFactPill
        fact={{
          ...mockFact,
          category: 'target_role',
          key: 'الوظيفة المستهدفة',
          value: 'مهندس حلول سحابية',
        }}
        locale="ar"
        onAccept={vi.fn()}
        onDismiss={vi.fn()}
      />,
    )

    expect(screen.getByText('الهدف الوظيفي')).toBeDefined()
    expect(screen.getByText('مهندس حلول سحابية')).toBeDefined()
  })
})

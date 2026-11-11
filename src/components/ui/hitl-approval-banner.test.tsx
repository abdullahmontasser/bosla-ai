// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import * as React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { HitlApprovalBanner } from './hitl-approval-banner'
import type { HitlApprovalRequest } from '@/types/agent'

describe('HitlApprovalBanner primitive (covers: AC-3, AC-6)', () => {
  const mockRequest: HitlApprovalRequest = {
    toolCallId: 'call_hitl_1',
    toolName: 'tailorResumeSection',
    actionTitle: 'Tailor Professional Summary',
    description: 'Align technical keywords with the Senior Backend role',
    proposedChanges: {
      targetLabel: 'Professional Summary',
      targetPath: 'profile.summary',
      before: 'Experienced software engineer skilled in JavaScript and web development.',
      after:
        'Senior backend engineer with 6+ years architecting distributed Node.js microservices and PostgreSQL systems.',
    },
    status: 'pending',
    context: {
      page: 'tailor',
      locale: 'en',
      entityId: 'resume_123',
    },
  }

  it('renders structured diff with before and after snapshots and bdi isolation', () => {
    const onApprove = vi.fn()
    const onReject = vi.fn()

    render(
      <HitlApprovalBanner
        request={mockRequest}
        locale="en"
        onApprove={onApprove}
        onReject={onReject}
      />,
    )

    // Action title and target label
    expect(screen.getByText('Tailor Professional Summary')).toBeDefined()
    expect(screen.getByText('Professional Summary')).toBeDefined()

    // Diff values
    expect(
      screen.getByText('Experienced software engineer skilled in JavaScript and web development.'),
    ).toBeDefined()
    expect(
      screen.getByText(
        'Senior backend engineer with 6+ years architecting distributed Node.js microservices and PostgreSQL systems.',
      ),
    ).toBeDefined()

    // Bdi tags exist
    const bdiElements = screen.getAllByText((content, element) => {
      return element?.tagName.toLowerCase() === 'bdi'
    })
    expect(bdiElements.length).toBeGreaterThanOrEqual(2)
  })

  it('invokes onApprove when candidate confirms update', () => {
    const onApprove = vi.fn()
    const onReject = vi.fn()

    render(
      <HitlApprovalBanner
        request={mockRequest}
        locale="en"
        onApprove={onApprove}
        onReject={onReject}
      />,
    )

    const approveBtn = screen.getByRole('button', { name: /approve/i })
    fireEvent.click(approveBtn)

    expect(onApprove).toHaveBeenCalledTimes(1)
    expect(onApprove).toHaveBeenCalledWith('call_hitl_1')
    expect(onReject).not.toHaveBeenCalled()
  })

  it('invokes onReject when candidate rejects update', () => {
    const onApprove = vi.fn()
    const onReject = vi.fn()

    render(
      <HitlApprovalBanner
        request={mockRequest}
        locale="en"
        onApprove={onApprove}
        onReject={onReject}
      />,
    )

    const rejectBtn = screen.getByRole('button', { name: /reject/i })
    fireEvent.click(rejectBtn)

    expect(onReject).toHaveBeenCalledTimes(1)
    expect(onReject).toHaveBeenCalledWith('call_hitl_1')
    expect(onApprove).not.toHaveBeenCalled()
  })

  it('displays loading spinner and disables buttons during isSaving state', () => {
    const onApprove = vi.fn()
    const onReject = vi.fn()

    render(
      <HitlApprovalBanner
        request={{ ...mockRequest, isSaving: true }}
        locale="en"
        onApprove={onApprove}
        onReject={onReject}
      />,
    )

    const approveBtn = screen.getByRole('button', { name: /applying/i })
    const rejectBtn = screen.getByRole('button', { name: /reject/i })

    expect(approveBtn.getAttribute('disabled')).not.toBeNull()
    expect(rejectBtn.getAttribute('disabled')).not.toBeNull()
  })

  it('renders error message upon optimistic rollback or failure', () => {
    const onApprove = vi.fn()
    const onReject = vi.fn()

    render(
      <HitlApprovalBanner
        request={{ ...mockRequest, error: 'Database update failed. Rolling back.' }}
        locale="en"
        onApprove={onApprove}
        onReject={onReject}
      />,
    )

    expect(screen.getByRole('alert')).toBeDefined()
    expect(screen.getByText('Database update failed. Rolling back.')).toBeDefined()
  })

  it('renders dedicated sr-only live region with localized announcement', () => {
    const { rerender } = render(
      <HitlApprovalBanner
        request={mockRequest}
        locale="ar"
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />,
    )

    const srOnly = screen.getByRole('status')
    expect(srOnly.className).toContain('sr-only')
    expect(srOnly.textContent).toContain('طلب موافقة جديد')

    rerender(
      <HitlApprovalBanner
        request={{ ...mockRequest, status: 'approved' }}
        locale="ar"
        onApprove={vi.fn()}
        onReject={vi.fn()}
      />,
    )
    expect(srOnly.textContent).toContain('تمت الموافقة وتطبيق التعديل')
  })
})

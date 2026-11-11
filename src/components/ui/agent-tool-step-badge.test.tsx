// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { AgentToolStepBadge } from './agent-tool-step-badge'
import type { AgentToolStep } from '@/types/agent'

describe('AgentToolStepBadge primitive (covers: AC-2, AC-6)', () => {
  beforeEach(() => {
    document.documentElement.dir = 'ltr'
    vi.useFakeTimers()
  })

  afterEach(() => {
    document.documentElement.dir = 'ltr'
    vi.useRealTimers()
  })

  it('renders all 5 states in lifecycle with appropriate labels and styles', () => {
    const baseStep: AgentToolStep = {
      toolCallId: 'call_1',
      toolName: 'inspectJobPosting',
      args: { jobPostingId: 'job_123' },
      status: 'idle',
      startedAt: 1000,
    }

    // 1. idle
    const { rerender } = render(<AgentToolStepBadge step={baseStep} locale="en" />)
    expect(screen.getByTestId('agent-tool-step-badge').getAttribute('data-status')).toBe('idle')
    expect(screen.getByText('Idle')).toBeDefined()
    expect(screen.getByText('Inspect Job Posting')).toBeDefined()

    // 2. calling
    rerender(<AgentToolStepBadge step={{ ...baseStep, status: 'calling' }} locale="en" />)
    expect(screen.getByTestId('agent-tool-step-badge').getAttribute('data-status')).toBe('calling')
    expect(screen.getByText('Calling...')).toBeDefined()

    // 3. awaiting_approval
    rerender(
      <AgentToolStepBadge
        step={{
          ...baseStep,
          status: 'awaiting_approval',
          approvalRequestedAt: 2500,
        }}
        locale="en"
      />,
    )
    expect(screen.getByTestId('agent-tool-step-badge').getAttribute('data-status')).toBe(
      'awaiting_approval',
    )
    expect(screen.getByText('Awaiting Approval')).toBeDefined()

    // 4. completed
    rerender(
      <AgentToolStepBadge
        step={{
          ...baseStep,
          status: 'completed',
          completedAt: 3200,
        }}
        locale="en"
      />,
    )
    expect(screen.getByTestId('agent-tool-step-badge').getAttribute('data-status')).toBe(
      'completed',
    )
    expect(screen.getByText('Completed')).toBeDefined()

    // 5. failed
    rerender(
      <AgentToolStepBadge
        step={{
          ...baseStep,
          status: 'failed',
          error: 'Connection timed out',
        }}
        locale="en"
      />,
    )
    expect(screen.getByTestId('agent-tool-step-badge').getAttribute('data-status')).toBe('failed')
    expect(screen.getByText('Failed')).toBeDefined()
  })

  it('freezes elapsed execution time when transitioning to awaiting_approval', () => {
    const startedAt = 1000
    const approvalRequestedAt = 3500 // 2.5s elapsed

    const step: AgentToolStep = {
      toolCallId: 'call_2',
      toolName: 'tailorResumeSection',
      args: { section: 'summary' },
      status: 'awaiting_approval',
      startedAt,
      approvalRequestedAt,
    }

    render(<AgentToolStepBadge step={step} locale="en" />)

    // Duration is exactly (3500 - 1000) = 2.5s
    expect(screen.getByText('2.5s')).toBeDefined()

    // Advance fake timer by 10 seconds
    vi.advanceTimersByTime(10000)

    // Elapsed time remains frozen at 2.5s
    expect(screen.getByText('2.5s')).toBeDefined()
  })

  it('renders localized Arabic labels and maps registry names', () => {
    const step: AgentToolStep = {
      toolCallId: 'call_3',
      toolName: 'tailorResumeSection',
      args: { section: 'experience' },
      status: 'calling',
      startedAt: Date.now(),
    }

    render(<AgentToolStepBadge step={step} locale="ar" />)

    expect(screen.getByText('تخصيص قسم بالسيرة الذاتية')).toBeDefined()
    expect(screen.getByText('جارٍ الفحص...')).toBeDefined()
  })

  it('triggers onRetry callback on failed status', () => {
    const onRetry = vi.fn()
    const step: AgentToolStep = {
      toolCallId: 'call_retry_1',
      toolName: 'inspectJobPosting',
      args: {},
      status: 'failed',
      startedAt: 1000,
    }

    render(<AgentToolStepBadge step={step} locale="en" onRetry={onRetry} />)

    const retryBtn = screen.getByRole('button', { name: /retry/i })
    fireEvent.click(retryBtn)

    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(onRetry).toHaveBeenCalledWith('call_retry_1')
  })

  it('applies rtl:-scale-x-100 horizontal mirroring strictly to directional tools', () => {
    // 1. Directional tool: tailorResumeSection (isMutating: true, directionalIcon: true)
    const directionalStep: AgentToolStep = {
      toolCallId: 'call_dir',
      toolName: 'tailorResumeSection',
      args: {},
      status: 'calling',
      startedAt: 1000,
    }

    const { container, rerender } = render(
      <AgentToolStepBadge step={directionalStep} locale="ar" />,
    )
    const directionalSvg = container.querySelector('svg.rtl\\:-scale-x-100')
    expect(directionalSvg).not.toBeNull()

    // 2. Symmetric tool: inspectJobPosting (directionalIcon: false)
    const symmetricStep: AgentToolStep = {
      toolCallId: 'call_sym',
      toolName: 'inspectJobPosting',
      args: {},
      status: 'calling',
      startedAt: 1000,
    }

    rerender(<AgentToolStepBadge step={symmetricStep} locale="ar" />)
    const inspectSvgs = container.querySelectorAll('svg')
    // Inspect icon does not have rtl:-scale-x-100
    inspectSvgs.forEach((svg) => {
      if (svg.parentElement?.className.includes('text-foreground')) {
        expect(svg.className.baseVal).not.toContain('rtl:-scale-x-100')
      }
    })
  })
})

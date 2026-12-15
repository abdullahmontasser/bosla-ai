// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { AgentCopilotDrawer } from './agent-copilot-drawer'
import type { UseAgentChatReturn } from '@/hooks/use-agent-chat'
import type { AgentContextPayload } from '@/types/agent'

describe('AgentCopilotDrawer compound primitive (covers: AC-1, AC-6)', () => {
  const mockContext: AgentContextPayload = {
    page: 'tailor',
    locale: 'en',
    entityId: 'resume_101',
  }

  const mockChat: UseAgentChatReturn = {
    messages: [],
    status: 'ready',
    error: undefined,
    sendMessage: vi.fn(),
    stop: vi.fn(),
    clearChat: vi.fn(),
    setMessages: vi.fn(),
    toolSteps: [],
    activeStep: undefined,
    retryToolStep: vi.fn(),
    approvalQueue: [],
    activeApproval: undefined,
    approveRequest: vi.fn(),
    rejectRequest: vi.fn(),
    memoryFacts: [],
    acceptMemoryFact: vi.fn(),
    rejectMemoryFact: vi.fn(),
    editMemoryFact: vi.fn(),
    cacheKey: 'test-key',
    hasCachedMessages: false,
  }

  beforeEach(() => {
    document.documentElement.dir = 'ltr'
    // Default to desktop viewport
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes('min-width: 1024px'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  })

  afterEach(() => {
    document.documentElement.dir = 'ltr'
  })

  it('renders non-modal drawer on desktop viewports (modal=false, no backdrop)', () => {
    render(
      <AgentCopilotDrawer.Root defaultOpen context={mockContext} chat={mockChat}>
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Header title="Test Copilot" />
          <AgentCopilotDrawer.Body />
          <AgentCopilotDrawer.Footer />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>,
    )

    const content = screen.getByTestId('agent-copilot-content')
    expect(content.getAttribute('data-mode')).toBe('non-modal')
    expect(content.getAttribute('dir')).toBe('ltr')

    // Backdrop overlay is not rendered in non modal desktop mode
    const overlay = document.querySelector('.backdrop-blur-xs')
    expect(overlay).toBeNull()
  })

  it('allows focus to move to the workbench while the desktop drawer is open', async () => {
    render(
      <>
        <button>Workbench action</button>
        <AgentCopilotDrawer.Root defaultOpen context={mockContext} chat={mockChat}>
          <AgentCopilotDrawer.Content>
            <AgentCopilotDrawer.Header />
          </AgentCopilotDrawer.Content>
        </AgentCopilotDrawer.Root>
      </>,
    )
    const action = screen.getByRole('button', { name: 'Workbench action' })
    action.focus()
    await waitFor(() => expect(document.activeElement).toBe(action))
    expect(document.body.style.overflow).not.toBe('hidden')
  })

  it('renders modal drawer with backdrop on mobile viewports (< 1024px)', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: false, // mobile viewport
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    render(
      <AgentCopilotDrawer.Root defaultOpen context={mockContext} chat={mockChat}>
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Header title="Test Copilot" />
          <AgentCopilotDrawer.Body />
          <AgentCopilotDrawer.Footer />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>,
    )

    const content = screen.getByTestId('agent-copilot-content')
    expect(content.getAttribute('data-mode')).toBe('modal')

    // Backdrop overlay is present on mobile
    const overlay = document.querySelector('.backdrop-blur-xs')
    expect(overlay).not.toBeNull()
  })

  it('configures hardware accelerated --drawer-slide-from custom property for LTR and RTL', () => {
    const css = readFileSync('src/app/globals.css', 'utf8')
    expect(css).toContain("[data-slot='agent-copilot-drawer'][dir='rtl']")
    expect(css).toContain('translate3d(var(--drawer-slide-from), 0, 0)')
    // 1. LTR
    const { unmount } = render(
      <AgentCopilotDrawer.Root
        defaultOpen
        context={{ ...mockContext, locale: 'en' }}
        chat={mockChat}
      >
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Body />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>,
    )

    let content = screen.getByTestId('agent-copilot-content')
    expect(content.style.getPropertyValue('--drawer-slide-from')).toBe('100%')
    expect(content.getAttribute('dir')).toBe('ltr')

    unmount()

    // 2. RTL
    render(
      <AgentCopilotDrawer.Root
        defaultOpen
        context={{ ...mockContext, locale: 'ar' }}
        chat={mockChat}
      >
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Body />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>,
    )

    content = screen.getByTestId('agent-copilot-content')
    expect(content.style.getPropertyValue('--drawer-slide-from')).toBe('-100%')
    expect(content.getAttribute('dir')).toBe('rtl')
  })

  it('renders trigger button and reflects pending approval pulse indicator', () => {
    const chatWithPending: UseAgentChatReturn = {
      ...mockChat,
      approvalQueue: [
        {
          toolCallId: 'call_p_1',
          toolName: 'tailorResumeSection',
          actionTitle: 'Action',
          description: 'Desc',
          proposedChanges: { targetLabel: 'Lbl', targetPath: 'p', after: 'after' },
          status: 'pending',
          context: mockContext,
        },
      ],
    }

    render(
      <AgentCopilotDrawer.Root context={mockContext} chat={chatWithPending}>
        <AgentCopilotDrawer.Trigger />
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Body />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>,
    )

    const trigger = screen.getByTestId('agent-copilot-trigger')
    expect(trigger).toBeDefined()
    expect(trigger.className).toContain('border-amber-500/60')

    const pulseDot = trigger.querySelector('.animate-pulse')
    expect(pulseDot).not.toBeNull()
  })

  it('allows sending a message from the footer input', () => {
    const sendMessageSpy = vi.fn()
    const customChat = { ...mockChat, sendMessage: sendMessageSpy }

    render(
      <AgentCopilotDrawer.Root defaultOpen context={mockContext} chat={customChat}>
        <AgentCopilotDrawer.Content>
          <AgentCopilotDrawer.Body />
          <AgentCopilotDrawer.Footer />
        </AgentCopilotDrawer.Content>
      </AgentCopilotDrawer.Root>,
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Can you tailor my summary?' } })

    const sendBtn = screen.getByRole('button', { name: /send/i })
    fireEvent.click(sendBtn)

    expect(sendMessageSpy).toHaveBeenCalledWith('Can you tailor my summary?')
  })
})

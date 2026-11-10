// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { SplitWorkbench, SplitWorkbenchMain } from './split-workbench'

describe('SplitWorkbench layout primitive (covers: AC-3, AC-5, AC-6)', () => {
  beforeEach(() => {
    document.documentElement.dir = 'ltr'
  })

  afterEach(() => {
    document.documentElement.dir = 'ltr'
  })

  it('renders dual pane workbench with start sidebar and linked toggle controls', () => {
    render(
      <SplitWorkbench sidebarPosition="start">
        <SplitWorkbench.Toggle data-testid="toggle" />
        <SplitWorkbench.Sidebar data-testid="sidebar">Sidebar Body</SplitWorkbench.Sidebar>
        <SplitWorkbench.Main data-testid="main">Main Canvas</SplitWorkbench.Main>
      </SplitWorkbench>,
    )

    const toggle = screen.getByTestId('toggle')
    const sidebar = screen.getByTestId('sidebar')
    const main = screen.getByTestId('main')

    expect(sidebar.id).toMatch(/^split-workbench-sidebar-/)
    expect(toggle.getAttribute('aria-controls')).toBe(sidebar.id)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.getAttribute('data-state')).toBe('open')
    expect(toggle.getAttribute('data-side')).toBe('start')

    // Sidebar has logical end border (border-e)
    expect(sidebar.className).toContain('border-e')
    expect(sidebar.className).toContain('border-border-hairline')
    expect(sidebar.className).not.toContain('border-l')
    expect(sidebar.className).not.toContain('border-r')
    expect(sidebar.className).not.toContain('order-last')

    // Main defaults to region landmark
    expect(main.getAttribute('role')).toBe('region')
    expect(main.tagName.toLowerCase()).toBe('div')
  })

  it('handles sidebarPosition="end" with logical start border and order-last placement', () => {
    render(
      <SplitWorkbench sidebarPosition="end">
        <SplitWorkbench.Sidebar data-testid="sidebar">Sidebar Body</SplitWorkbench.Sidebar>
        <SplitWorkbench.Main data-testid="main">Main Canvas</SplitWorkbench.Main>
      </SplitWorkbench>,
    )

    const sidebar = screen.getByTestId('sidebar')
    expect(sidebar.className).toContain('border-s')
    expect(sidebar.className).toContain('border-border-hairline')
    expect(sidebar.className).toContain('order-last')
    expect(sidebar.getAttribute('data-side')).toBe('end')
  })

  it('toggles desktop sidebar collapse state cleanly with transitions', () => {
    // Set viewport width to desktop (>= 1024px)
    window.innerWidth = 1200

    render(
      <SplitWorkbench defaultDesktopOpen={true}>
        <SplitWorkbench.Toggle data-testid="toggle" />
        <SplitWorkbench.Sidebar data-testid="sidebar">Sidebar Body</SplitWorkbench.Sidebar>
      </SplitWorkbench>,
    )

    const toggle = screen.getByTestId('toggle')
    const sidebar = screen.getByTestId('sidebar')

    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(sidebar.className).toContain('opacity-100')
    expect(sidebar.className).not.toContain('w-0')

    // Click toggle to collapse
    act(() => {
      fireEvent.click(toggle)
    })

    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(sidebar.className).toContain('w-0')
    expect(sidebar.className).toContain('opacity-0')
    expect(sidebar.className).toContain('overflow-hidden')
    expect(sidebar.getAttribute('aria-hidden')).toBe('true')

    // Click toggle to reopen
    act(() => {
      fireEvent.click(toggle)
    })

    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(sidebar.className).toContain('opacity-100')
    expect(sidebar.className).not.toContain('w-0')
  })

  it('supports controlled open states and event handlers', () => {
    const handleDesktopChange = vi.fn()
    window.innerWidth = 1200

    render(
      <SplitWorkbench desktopOpen={true} onDesktopOpenChange={handleDesktopChange}>
        <SplitWorkbench.Toggle data-testid="toggle" />
        <SplitWorkbench.Sidebar data-testid="sidebar">Controlled</SplitWorkbench.Sidebar>
      </SplitWorkbench>,
    )

    const toggle = screen.getByTestId('toggle')
    act(() => {
      fireEvent.click(toggle)
    })

    expect(handleDesktopChange).toHaveBeenCalledWith(false)
  })

  it('mounts mobile sheet drawer when on mobile viewports (< 1024px)', () => {
    window.innerWidth = 768

    render(
      <SplitWorkbench defaultMobileOpen={false}>
        <SplitWorkbench.Toggle data-testid="mobile-toggle" />
        <SplitWorkbench.Sidebar data-testid="sidebar">
          <div data-testid="inner-content">Drawer Item</div>
        </SplitWorkbench.Sidebar>
      </SplitWorkbench>,
    )

    const toggle = screen.getByTestId('mobile-toggle')

    // Initially sheet content is not open
    expect(document.querySelector('[data-slot="workbench-drawer"]')).toBeNull()

    // Trigger toggle in mobile mode
    act(() => {
      fireEvent.click(toggle)
    })

    // Sheet drawer content mounts in Radix Dialog portal
    const drawer = document.querySelector('[data-slot="workbench-drawer"]')
    expect(drawer).not.toBeNull()
    expect(drawer?.getAttribute('data-side')).toBe('start')
    expect(drawer?.className).toContain('animate-workbench-drawer-in')
    expect(drawer?.className).toContain('border-e')
  })

  it('mirrors directional layout properly when document direction is RTL', () => {
    document.documentElement.dir = 'rtl'

    render(
      <SplitWorkbench sidebarPosition="start">
        <SplitWorkbench.Toggle data-testid="rtl-toggle" />
        <SplitWorkbench.Sidebar data-testid="rtl-sidebar">محتوى القائمة</SplitWorkbench.Sidebar>
      </SplitWorkbench>,
    )

    const sidebar = screen.getByTestId('rtl-sidebar')
    // Uses logical border-e which naturally aligns to physical left in RTL
    expect(sidebar.className).toContain('border-e')
    expect(sidebar.className).not.toContain('border-left')
    expect(sidebar.className).not.toContain('border-right')

    const icon = screen.getByTestId('rtl-toggle').querySelector('svg')
    expect(icon?.className.baseVal || icon?.className).toContain('rtl:rotate-180')
  })

  it('supports as="main" or asChild on SplitWorkbenchMain', () => {
    const { rerender } = render(
      <SplitWorkbench>
        <SplitWorkbenchMain as="main" data-testid="custom-main">
          Direct Main Landmark
        </SplitWorkbenchMain>
      </SplitWorkbench>,
    )

    let main = screen.getByTestId('custom-main')
    expect(main.tagName.toLowerCase()).toBe('main')
    expect(main.getAttribute('role')).toBeNull()

    rerender(
      <SplitWorkbench>
        <SplitWorkbenchMain asChild>
          <article data-testid="custom-main">Article Content</article>
        </SplitWorkbenchMain>
      </SplitWorkbench>,
    )

    main = screen.getByTestId('custom-main')
    expect(main.tagName.toLowerCase()).toBe('article')
    expect(main.getAttribute('role')).toBe('region')
  })
})

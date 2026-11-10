// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import { Surface } from './surface'

describe('Surface primitive (covers: AC-1, AC-2, AC-5, AC-6)', () => {
  it('renders default panel variant without borders or padding', () => {
    render(<Surface data-testid="surface-default">Content</Surface>)
    const el = screen.getByTestId('surface-default')
    expect(el).toBeDefined()
    expect(el.getAttribute('data-slot')).toBe('surface')
    expect(el.className).toContain('bg-surface-panel')
    expect(el.className).toContain('text-text-primary')
    expect(el.className).toContain('border-0')
    expect(el.className).toContain('p-0')
  })

  it('renders all four elevation variants correctly', () => {
    const { rerender } = render(<Surface data-testid="surface-var" variant="canvas" />)
    expect(screen.getByTestId('surface-var').className).toContain('bg-surface-canvas')

    rerender(<Surface data-testid="surface-var" variant="panel" />)
    expect(screen.getByTestId('surface-var').className).toContain('bg-surface-panel')

    rerender(<Surface data-testid="surface-var" variant="elevated" />)
    expect(screen.getByTestId('surface-var').className).toContain('bg-surface-elevated')
    expect(screen.getByTestId('surface-var').className).toContain('shadow-xs')

    rerender(<Surface data-testid="surface-var" variant="sunken" />)
    expect(screen.getByTestId('surface-var').className).toContain('bg-surface-sunken')
  })

  it('renders logical hairline borders without physical direction classes', () => {
    const { rerender } = render(<Surface data-testid="surface-border" border="all" />)
    const el = screen.getByTestId('surface-border')
    expect(el.className).toContain('border')
    expect(el.className).toContain('border-border-hairline')

    rerender(<Surface data-testid="surface-border" border="start" />)
    expect(el.className).toContain('border-s')
    expect(el.className).toContain('border-border-hairline')
    expect(el.className).not.toContain('border-l')
    expect(el.className).not.toContain('border-r')

    rerender(<Surface data-testid="surface-border" border="end" />)
    expect(el.className).toContain('border-e')
    expect(el.className).toContain('border-border-hairline')
    expect(el.className).not.toContain('border-l')
    expect(el.className).not.toContain('border-r')

    rerender(<Surface data-testid="surface-border" border="x" />)
    expect(el.className).toContain('border-s')
    expect(el.className).toContain('border-e')
    expect(el.className).not.toContain('border-l')
    expect(el.className).not.toContain('border-r')

    rerender(<Surface data-testid="surface-border" border="y" />)
    expect(el.className).toContain('border-t')
    expect(el.className).toContain('border-b')

    rerender(<Surface data-testid="surface-border" border="top" />)
    expect(el.className).toContain('border-t')

    rerender(<Surface data-testid="surface-border" border="bottom" />)
    expect(el.className).toContain('border-b')
  })

  it('applies padding variants correctly', () => {
    const { rerender } = render(<Surface data-testid="surface-pad" padding="sm" />)
    expect(screen.getByTestId('surface-pad').className).toContain('p-3')

    rerender(<Surface data-testid="surface-pad" padding="md" />)
    expect(screen.getByTestId('surface-pad').className).toContain('p-4 sm:p-6')

    rerender(<Surface data-testid="surface-pad" padding="lg" />)
    expect(screen.getByTestId('surface-pad').className).toContain('p-6 sm:p-8')
  })

  it('supports asChild rendering via Radix Slot', () => {
    render(
      <Surface asChild variant="elevated" border="all">
        <section aria-label="custom-section">Slotted Content</section>
      </Surface>,
    )
    const section = screen.getByRole('region', { name: 'custom-section' })
    expect(section.tagName.toLowerCase()).toBe('section')
    expect(section.className).toContain('bg-surface-elevated')
    expect(section.className).toContain('border-border-hairline')
  })

  it('forwards ref properly to DOM element', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Surface ref={ref}>Ref test</Surface>)
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(ref.current?.getAttribute('data-slot')).toBe('surface')
  })
})

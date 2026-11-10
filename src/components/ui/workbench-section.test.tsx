// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import * as React from 'react'
import { render, screen } from '@testing-library/react'
import {
  WorkbenchSection,
  WorkbenchSectionHeader,
  WorkbenchSectionTitle,
  WorkbenchSectionActions,
  WorkbenchSectionContent,
} from './workbench-section'

describe('WorkbenchSection compound primitive (covers: AC-4, AC-5, AC-6)', () => {
  it('renders section and automatically links aria-labelledby to Title id', () => {
    render(
      <WorkbenchSection data-testid="section">
        <WorkbenchSection.Header>
          <WorkbenchSection.Title>Section Title</WorkbenchSection.Title>
        </WorkbenchSection.Header>
        <WorkbenchSection.Content>Section Body</WorkbenchSection.Content>
      </WorkbenchSection>,
    )

    const section = screen.getByTestId('section')
    const title = screen.getByText('Section Title')
    expect(title.id).toMatch(/^workbench-section-title-/)
    expect(section.getAttribute('aria-labelledby')).toBe(title.id)
  })

  it('honors explicitly passed id on Title and aria-labelledby on Root', () => {
    render(
      <WorkbenchSection aria-labelledby="custom-heading-id" data-testid="custom-section">
        <WorkbenchSectionHeader>
          <WorkbenchSectionTitle id="custom-heading-id">Custom Heading</WorkbenchSectionTitle>
        </WorkbenchSectionHeader>
      </WorkbenchSection>,
    )

    const section = screen.getByTestId('custom-section')
    const heading = screen.getByText('Custom Heading')
    expect(heading.id).toBe('custom-heading-id')
    expect(section.getAttribute('aria-labelledby')).toBe('custom-heading-id')
  })

  it('renders header with sticky classes when requested', () => {
    const { rerender } = render(
      <WorkbenchSection>
        <WorkbenchSection.Header data-testid="header">Header</WorkbenchSection.Header>
      </WorkbenchSection>,
    )
    const header = screen.getByTestId('header')
    expect(header.className).toContain('border-b')
    expect(header.className).toContain('border-border-hairline')
    expect(header.className).not.toContain('sticky')

    rerender(
      <WorkbenchSection>
        <WorkbenchSection.Header data-testid="header" sticky>
          Header
        </WorkbenchSection.Header>
      </WorkbenchSection>,
    )
    expect(header.className).toContain('sticky')
    expect(header.className).toContain('top-0')
    expect(header.className).toContain('z-10')
  })

  it('aligns actions to the logical end with ms-auto and zero physical margin', () => {
    render(
      <WorkbenchSection>
        <WorkbenchSection.Header>
          <WorkbenchSection.Title>Title</WorkbenchSection.Title>
          <WorkbenchSection.Actions data-testid="actions">
            <button type="button">Action</button>
          </WorkbenchSection.Actions>
        </WorkbenchSection.Header>
      </WorkbenchSection>,
    )

    const actions = screen.getByTestId('actions')
    expect(actions.className).toContain('ms-auto')
    expect(actions.className).not.toContain('ml-auto')
    expect(actions.className).not.toContain('mr-auto')
  })

  it('renders content with divided hairlines and padding options', () => {
    render(
      <WorkbenchSection>
        <WorkbenchSection.Content data-testid="content" padding="md" divided>
          <div>Row 1</div>
          <div>Row 2</div>
        </WorkbenchSection.Content>
      </WorkbenchSection>,
    )

    const content = screen.getByTestId('content')
    expect(content.className).toContain('p-4 sm:p-6')
    expect(content.className).toContain('divide-y')
    expect(content.className).toContain('divide-border-hairline')
  })

  it('supports asChild on subcomponents', () => {
    render(
      <WorkbenchSection asChild>
        <div data-testid="slotted-section">
          <WorkbenchSectionActions asChild>
            <nav aria-label="custom-actions">
              <button type="button">Action 1</button>
            </nav>
          </WorkbenchSectionActions>
          <WorkbenchSectionContent asChild>
            <main data-testid="slotted-content">Main</main>
          </WorkbenchSectionContent>
        </div>
      </WorkbenchSection>,
    )

    const section = screen.getByTestId('slotted-section')
    expect(section.tagName.toLowerCase()).toBe('div')
    const nav = screen.getByRole('navigation', { name: 'custom-actions' })
    expect(nav.className).toContain('ms-auto')
    const content = screen.getByTestId('slotted-content')
    expect(content.tagName.toLowerCase()).toBe('main')
  })
})

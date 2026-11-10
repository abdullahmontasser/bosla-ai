'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'
import { type SurfacePadding } from './surface'

interface WorkbenchSectionContextValue {
  titleId: string
}

const WorkbenchSectionContext = React.createContext<WorkbenchSectionContextValue | null>(null)

export function useWorkbenchSectionContext() {
  return React.useContext(WorkbenchSectionContext)
}

export interface WorkbenchSectionProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean
}

export const WorkbenchSectionRoot = React.forwardRef<HTMLElement, WorkbenchSectionProps>(
  ({ className, asChild = false, children, ...props }, ref) => {
    const generatedId = React.useId()
    const titleId = `workbench-section-title-${generatedId}`
    const Comp = asChild ? Slot : 'section'

    return (
      <WorkbenchSectionContext.Provider value={{ titleId }}>
        <Comp
          ref={ref as React.Ref<HTMLElement>}
          data-slot="workbench-section"
          aria-labelledby={props['aria-labelledby'] ?? titleId}
          className={cn('relative flex flex-col', className)}
          {...props}
        >
          {children}
        </Comp>
      </WorkbenchSectionContext.Provider>
    )
  },
)
WorkbenchSectionRoot.displayName = 'WorkbenchSection'

export interface WorkbenchSectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  sticky?: boolean
}

export const WorkbenchSectionHeader = React.forwardRef<HTMLDivElement, WorkbenchSectionHeaderProps>(
  ({ className, sticky = false, children, ...props }, ref) => {
    return (
      <header
        ref={ref}
        data-slot="workbench-section-header"
        className={cn(
          'flex items-center justify-between gap-3 px-4 py-3 border-b border-border-hairline transition-colors',
          sticky && 'sticky top-0 z-10 bg-surface-canvas/95 backdrop-blur-xs',
          className,
        )}
        {...props}
      >
        {children}
      </header>
    )
  },
)
WorkbenchSectionHeader.displayName = 'WorkbenchSectionHeader'

export interface WorkbenchSectionTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4' | 'div'
}

export const WorkbenchSectionTitle = React.forwardRef<
  HTMLHeadingElement,
  WorkbenchSectionTitleProps
>(({ as = 'h2', className, children, id, ...props }, ref) => {
  const context = useWorkbenchSectionContext()
  const Component = as
  const resolvedId = id ?? context?.titleId

  return (
    <Component
      ref={ref}
      id={resolvedId}
      data-slot="workbench-section-title"
      className={cn(
        'text-base sm:text-lg font-semibold text-text-primary tracking-tight',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
})
WorkbenchSectionTitle.displayName = 'WorkbenchSectionTitle'

export interface WorkbenchSectionActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
}

export const WorkbenchSectionActions = React.forwardRef<
  HTMLDivElement,
  WorkbenchSectionActionsProps
>(({ asChild = false, className, children, ...props }, ref) => {
  const Comp = asChild ? Slot : 'div'

  return (
    <Comp
      ref={ref}
      data-slot="workbench-section-actions"
      className={cn('ms-auto flex items-center gap-2', className)}
      {...props}
    >
      {children}
    </Comp>
  )
})
WorkbenchSectionActions.displayName = 'WorkbenchSectionActions'

const paddingClasses: Record<SurfacePadding, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4 sm:p-6',
  lg: 'p-6 sm:p-8',
}

export interface WorkbenchSectionContentProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  padding?: SurfacePadding
  divided?: boolean
}

export const WorkbenchSectionContent = React.forwardRef<
  HTMLDivElement,
  WorkbenchSectionContentProps
>(({ asChild = false, padding = 'none', divided = false, className, children, ...props }, ref) => {
  const Comp = asChild ? Slot : 'div'

  return (
    <Comp
      ref={ref}
      data-slot="workbench-section-content"
      className={cn(
        'flex-1',
        paddingClasses[padding],
        divided && 'divide-y divide-border-hairline',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
})
WorkbenchSectionContent.displayName = 'WorkbenchSectionContent'

// Compound component attachment
export const WorkbenchSection = Object.assign(WorkbenchSectionRoot, {
  Header: WorkbenchSectionHeader,
  Title: WorkbenchSectionTitle,
  Actions: WorkbenchSectionActions,
  Content: WorkbenchSectionContent,
})

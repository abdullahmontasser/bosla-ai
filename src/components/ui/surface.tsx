import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export type SurfaceVariant = 'canvas' | 'panel' | 'elevated' | 'sunken'
export type HairlineBorder = 'none' | 'all' | 'start' | 'end' | 'top' | 'bottom' | 'x' | 'y'
export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg'

export const surfaceVariants = cva('transition-colors', {
  variants: {
    variant: {
      canvas: 'bg-surface-canvas text-text-primary',
      panel: 'bg-surface-panel text-text-primary',
      elevated: 'bg-surface-elevated text-text-primary shadow-xs',
      sunken: 'bg-surface-sunken text-text-primary',
    },
    border: {
      none: 'border-0',
      all: 'border border-border-hairline',
      start: 'border-s border-border-hairline',
      end: 'border-e border-border-hairline',
      top: 'border-t border-border-hairline',
      bottom: 'border-b border-border-hairline',
      x: 'border-s border-e border-border-hairline',
      y: 'border-t border-b border-border-hairline',
    },
    padding: {
      none: 'p-0',
      sm: 'p-3',
      md: 'p-4 sm:p-6',
      lg: 'p-6 sm:p-8',
    },
  },
  defaultVariants: {
    variant: 'panel',
    border: 'none',
    padding: 'none',
  },
})

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof surfaceVariants> {
  asChild?: boolean
  variant?: SurfaceVariant
  border?: HairlineBorder
  padding?: SurfacePadding
}

export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  ({ className, variant, border, padding, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'div'
    return (
      <Comp
        ref={ref}
        data-slot="surface"
        className={cn(surfaceVariants({ variant, border, padding, className }))}
        {...props}
      />
    )
  },
)

Surface.displayName = 'Surface'

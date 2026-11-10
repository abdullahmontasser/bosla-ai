'use client'

import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Slot } from '@radix-ui/react-slot'
import { PanelLeft, PanelRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RtlIcon } from './rtl-icon'

export type WorkbenchSidebarPosition = 'start' | 'end'

export interface SplitWorkbenchContextValue {
  sidebarId: string
  desktopOpen: boolean
  setDesktopOpen: (open: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  toggleDesktop: () => void
  toggleMobile: () => void
  sidebarPosition: WorkbenchSidebarPosition
}

const SplitWorkbenchContext = React.createContext<SplitWorkbenchContextValue | null>(null)

export function useSplitWorkbenchContext() {
  const context = React.useContext(SplitWorkbenchContext)
  if (!context) {
    throw new Error('useSplitWorkbenchContext must be used within a SplitWorkbench')
  }
  return context
}

export interface SplitWorkbenchProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebarPosition?: WorkbenchSidebarPosition
  defaultDesktopOpen?: boolean
  desktopOpen?: boolean
  onDesktopOpenChange?: (open: boolean) => void
  defaultMobileOpen?: boolean
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

export const SplitWorkbenchRoot = React.forwardRef<HTMLDivElement, SplitWorkbenchProps>(
  (
    {
      sidebarPosition = 'start',
      defaultDesktopOpen = true,
      desktopOpen: controlledDesktopOpen,
      onDesktopOpenChange,
      defaultMobileOpen = false,
      mobileOpen: controlledMobileOpen,
      onMobileOpenChange,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId()
    const sidebarId = `split-workbench-sidebar-${generatedId}`

    const [uncontrolledDesktopOpen, setUncontrolledDesktopOpen] = React.useState(defaultDesktopOpen)
    const desktopOpen =
      controlledDesktopOpen !== undefined ? controlledDesktopOpen : uncontrolledDesktopOpen

    const setDesktopOpen = React.useCallback(
      (open: boolean) => {
        if (controlledDesktopOpen === undefined) {
          setUncontrolledDesktopOpen(open)
        }
        onDesktopOpenChange?.(open)
      },
      [controlledDesktopOpen, onDesktopOpenChange],
    )

    const [uncontrolledMobileOpen, setUncontrolledMobileOpen] = React.useState(defaultMobileOpen)
    const mobileOpen =
      controlledMobileOpen !== undefined ? controlledMobileOpen : uncontrolledMobileOpen

    const setMobileOpen = React.useCallback(
      (open: boolean) => {
        if (controlledMobileOpen === undefined) {
          setUncontrolledMobileOpen(open)
        }
        onMobileOpenChange?.(open)
      },
      [controlledMobileOpen, onMobileOpenChange],
    )

    const toggleDesktop = React.useCallback(() => {
      setDesktopOpen(!desktopOpen)
    }, [desktopOpen, setDesktopOpen])

    const toggleMobile = React.useCallback(() => {
      setMobileOpen(!mobileOpen)
    }, [mobileOpen, setMobileOpen])

    const contextValue = React.useMemo<SplitWorkbenchContextValue>(
      () => ({
        sidebarId,
        desktopOpen,
        setDesktopOpen,
        mobileOpen,
        setMobileOpen,
        toggleDesktop,
        toggleMobile,
        sidebarPosition,
      }),
      [
        sidebarId,
        desktopOpen,
        setDesktopOpen,
        mobileOpen,
        setMobileOpen,
        toggleDesktop,
        toggleMobile,
        sidebarPosition,
      ],
    )

    return (
      <SplitWorkbenchContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-slot="split-workbench"
          data-sidebar-position={sidebarPosition}
          className={cn(
            'relative flex w-full h-full min-h-screen bg-surface-canvas text-text-primary overflow-hidden',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </SplitWorkbenchContext.Provider>
    )
  },
)
SplitWorkbenchRoot.displayName = 'SplitWorkbench'

const emptySubscribe = () => () => {}

function useIsMounted() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
}

export interface SplitWorkbenchSidebarProps extends React.HTMLAttributes<HTMLElement> {
  width?: string
  collapsible?: boolean
  title?: string
  description?: string
}

export const SplitWorkbenchSidebar = React.forwardRef<HTMLElement, SplitWorkbenchSidebarProps>(
  (
    {
      width = 'w-80',
      collapsible = true,
      title = 'Workbench Sidebar',
      description = 'Sidebar workspace controls and details',
      className,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const { sidebarId, desktopOpen, mobileOpen, setMobileOpen, sidebarPosition } =
      useSplitWorkbenchContext()
    const isMounted = useIsMounted()

    const isStart = sidebarPosition === 'start'
    const borderClass = isStart
      ? 'border-e border-border-hairline'
      : 'border-s border-border-hairline'
    const orderClass = !isStart ? 'order-last' : ''

    const isCollapsed = collapsible && !desktopOpen

    return (
      <>
        {/* Desktop Sidebar: CSS-responsive, static SSR-friendly */}
        <aside
          ref={ref}
          id={sidebarId}
          data-slot="split-workbench-sidebar"
          data-state={desktopOpen ? 'open' : 'closed'}
          data-side={sidebarPosition}
          aria-hidden={isCollapsed ? true : undefined}
          style={style}
          className={cn(
            'hidden lg:flex flex-col shrink-0 bg-surface-panel transition-all duration-200 ease-in-out',
            borderClass,
            orderClass,
            isCollapsed
              ? 'w-0 opacity-0 overflow-hidden border-none pointer-events-none'
              : cn(width, 'opacity-100'),
            className,
          )}
          {...props}
        >
          {children}
        </aside>

        {/* Mobile Drawer: Radix Dialog Portal deferred to post-hydration */}
        {isMounted && (
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs lg:hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
              <Dialog.Content
                data-slot="workbench-drawer"
                data-side={sidebarPosition}
                className={cn(
                  'fixed inset-y-0 z-50 flex flex-col bg-surface-panel text-text-primary shadow-xl lg:hidden transition ease-in-out duration-300 w-full max-w-xs focus:outline-hidden',
                  isStart
                    ? 'start-0 border-e border-border-hairline'
                    : 'end-0 border-s border-border-hairline',
                  'animate-workbench-drawer-in',
                )}
              >
                <Dialog.Title className="sr-only">{title}</Dialog.Title>
                <Dialog.Description className="sr-only">{description}</Dialog.Description>
                {children}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        )}
      </>
    )
  },
)
SplitWorkbenchSidebar.displayName = 'SplitWorkbenchSidebar'

export interface SplitWorkbenchMainProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  as?: 'div' | 'section' | 'main'
}

export const SplitWorkbenchMain = React.forwardRef<HTMLDivElement, SplitWorkbenchMainProps>(
  ({ asChild = false, as = 'div', className, children, ...props }, ref) => {
    const Comp = asChild ? Slot : as

    return (
      <Comp
        ref={ref}
        role={as === 'main' ? undefined : 'region'}
        data-slot="split-workbench-main"
        className={cn('flex-1 min-w-0 flex flex-col bg-surface-canvas overflow-y-auto', className)}
        {...props}
      >
        {children}
      </Comp>
    )
  },
)
SplitWorkbenchMain.displayName = 'SplitWorkbenchMain'

export interface SplitWorkbenchToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const SplitWorkbenchToggle = React.forwardRef<HTMLButtonElement, SplitWorkbenchToggleProps>(
  ({ asChild = false, className, onClick, children, ...props }, ref) => {
    const { sidebarId, desktopOpen, mobileOpen, toggleDesktop, toggleMobile, sidebarPosition } =
      useSplitWorkbenchContext()

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (e.defaultPrevented) return

      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        toggleMobile()
      } else {
        toggleDesktop()
      }
    }

    const Comp = asChild ? Slot : 'button'
    const IconComp = sidebarPosition === 'end' ? PanelRight : PanelLeft

    return (
      <Comp
        ref={ref}
        type="button"
        aria-controls={sidebarId}
        aria-expanded={desktopOpen || mobileOpen}
        data-slot="split-workbench-toggle"
        data-state={desktopOpen || mobileOpen ? 'open' : 'closed'}
        data-side={sidebarPosition}
        onClick={handleClick}
        className={cn(
          'inline-flex items-center justify-center rounded-md p-2 text-text-secondary hover:text-text-primary hover:bg-surface-sunken focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring transition-colors',
          className,
        )}
        {...props}
      >
        {children ?? (
          <>
            <RtlIcon icon={IconComp} className="size-5" />
            <span className="sr-only">Toggle sidebar</span>
          </>
        )}
      </Comp>
    )
  },
)
SplitWorkbenchToggle.displayName = 'SplitWorkbenchToggle'

export const SplitWorkbench = Object.assign(SplitWorkbenchRoot, {
  Sidebar: SplitWorkbenchSidebar,
  Main: SplitWorkbenchMain,
  Toggle: SplitWorkbenchToggle,
})

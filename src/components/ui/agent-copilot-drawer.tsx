'use client'

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  Sparkles,
  X,
  Send,
  Square,
  Trash2,
  Bot,
  User,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAgentChat, type UseAgentChatReturn } from '@/hooks/use-agent-chat'
import { AgentToolStepBadge } from '@/components/ui/agent-tool-step-badge'
import { HitlApprovalBanner } from '@/components/ui/hitl-approval-banner'
import { MemoryFactPill } from '@/components/ui/memory-fact-pill'
import type { AgentContextPayload, WorkbenchAgentAdapter } from '@/types/agent'

export interface AgentCopilotDrawerContextValue {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  isDesktop: boolean
  locale: 'ar' | 'en'
  context: AgentContextPayload
  adapter?: WorkbenchAgentAdapter
  chat: UseAgentChatReturn
  width: string
  setWidth: (width: string) => void
}

const AgentCopilotDrawerContext = createContext<AgentCopilotDrawerContextValue | null>(null)

export function useAgentCopilotDrawer() {
  const ctx = useContext(AgentCopilotDrawerContext)
  if (!ctx) {
    throw new Error('useAgentCopilotDrawer must be used within an AgentCopilotDrawer.Root')
  }
  return ctx
}

export interface AgentCopilotDrawerRootProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  context: AgentContextPayload
  adapter?: WorkbenchAgentAdapter
  userId?: string
  chat?: UseAgentChatReturn
  children: React.ReactNode
}

export function AgentCopilotDrawerRoot({
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  context,
  adapter,
  userId,
  chat: externalChat,
  children,
}: AgentCopilotDrawerRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen

  const setIsOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen)
    }
    if (onOpenChange) {
      onOpenChange(nextOpen)
    }
  }

  // Detect desktop viewport (>= 1024px) for non modal operation via useSyncExternalStore
  const isDesktop = useSyncExternalStore(
    (callback) => {
      if (typeof window === 'undefined') return () => {}
      const mediaQuery = window.matchMedia('(min-width: 1024px)')
      mediaQuery.addEventListener('change', callback)
      return () => mediaQuery.removeEventListener('change', callback)
    },
    () => (typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true),
    () => true,
  )

  // Instantiated at Root level so closing drawer never aborts in flight streams or drops approval requests
  const internalChat = useAgentChat({
    userId,
    context,
    adapter,
  })

  const chat = externalChat || internalChat
  const [width, setWidth] = useState('w-full sm:w-[440px] lg:w-[460px]')

  return (
    <AgentCopilotDrawerContext.Provider
      value={{
        isOpen,
        setIsOpen,
        isDesktop,
        locale: context.locale,
        context,
        adapter,
        chat,
        width,
        setWidth,
      }}
    >
      <DialogPrimitive.Root open={isOpen} onOpenChange={setIsOpen} modal={!isDesktop}>
        {children}
      </DialogPrimitive.Root>
    </AgentCopilotDrawerContext.Provider>
  )
}

export interface AgentCopilotDrawerTriggerProps {
  asChild?: boolean
  children?: React.ReactNode
  className?: string
}

export function AgentCopilotDrawerTrigger({
  asChild = false,
  children,
  className,
}: AgentCopilotDrawerTriggerProps) {
  const { locale, chat } = useAgentCopilotDrawer()
  const isArabic = locale === 'ar'
  const hasPendingApproval = chat.approvalQueue.some((req) => req.status === 'pending')

  if (asChild && children) {
    return <DialogPrimitive.Trigger asChild>{children}</DialogPrimitive.Trigger>
  }

  return (
    <DialogPrimitive.Trigger asChild>
      <button
        type="button"
        aria-label={isArabic ? 'فتح مساعد بوصلة الذكي' : 'Open Bosla Copilot'}
        data-testid="agent-copilot-trigger"
        className={cn(
          'relative inline-flex items-center gap-2 rounded-[2px] border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors select-none',
          hasPendingApproval &&
            'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300',
          className,
        )}
      >
        <Sparkles className="h-4 w-4 text-primary" />
        <span>{children || (isArabic ? 'مساعد بوصلة' : 'Bosla Copilot')}</span>
        {hasPendingApproval && (
          <span
            className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"
            aria-label={isArabic ? 'توجد موافقة معلقة' : 'Pending approval required'}
          />
        )}
      </button>
    </DialogPrimitive.Trigger>
  )
}

export interface AgentCopilotDrawerContentProps {
  className?: string
  children: React.ReactNode
}

export function AgentCopilotDrawerContent({ className, children }: AgentCopilotDrawerContentProps) {
  const { isDesktop, locale, width } = useAgentCopilotDrawer()
  const isArabic = locale === 'ar'
  const dir = isArabic ? 'rtl' : 'ltr'

  // Hardware accelerated transform with logical custom property --drawer-slide-from
  // In LTR: 100% (from right edge)
  // In RTL: -100% (from left edge)
  const slideStyle = {
    '--drawer-slide-from': isArabic ? '-100%' : '100%',
  } as React.CSSProperties

  return (
    <DialogPrimitive.Portal>
      {/* Mobile Backdrop with Blur (Only rendered on mobile modal viewports) */}
      {!isDesktop && (
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      )}

      {/* Drawer Surface */}
      <DialogPrimitive.Content
        dir={dir}
        style={slideStyle}
        data-testid="agent-copilot-content"
        data-mode={isDesktop ? 'non-modal' : 'modal'}
        className={cn(
          'fixed inset-y-0 end-0 z-50 flex flex-col bg-card text-card-foreground border-s border-border shadow-2xl transition-transform duration-300 ease-in-out focus:outline-none',
          'data-[state=open]:translate-x-0',
          isArabic
            ? 'data-[state=closed]:-translate-x-full'
            : 'data-[state=closed]:translate-x-full',
          width,
          className,
        )}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export interface AgentCopilotDrawerHeaderProps {
  title?: string
  children?: React.ReactNode
  className?: string
}

export function AgentCopilotDrawerHeader({
  title,
  children,
  className,
}: AgentCopilotDrawerHeaderProps) {
  const { locale, setIsOpen } = useAgentCopilotDrawer()
  const isArabic = locale === 'ar'

  return (
    <header
      className={cn(
        'flex items-center justify-between border-b border-border px-4 py-3 bg-muted/20 select-none',
        className,
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-primary/10 text-primary">
          <Bot className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <DialogPrimitive.Title className="text-sm font-semibold text-foreground truncate">
            {title || (isArabic ? 'مساعد بوصلة الذكي' : 'Bosla Copilot')}
          </DialogPrimitive.Title>
        </div>
      </div>

      <div className="flex items-center gap-1.5 ms-2">
        {children}
        <DialogPrimitive.Close asChild>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
            aria-label={isArabic ? 'إغلاق المساعد' : 'Close Copilot'}
          >
            <X className="h-4 w-4" />
          </button>
        </DialogPrimitive.Close>
      </div>
    </header>
  )
}

export function AgentCopilotDrawerTitle({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <DialogPrimitive.Title className={cn('text-sm font-semibold text-foreground', className)}>
      {children}
    </DialogPrimitive.Title>
  )
}

export interface AgentCopilotDrawerBodyProps {
  children?: React.ReactNode
  className?: string
}

const STARTER_SUGGESTIONS: Record<string, { ar: string[]; en: string[] }> = {
  tailor: {
    ar: [
      'لخّص نقاط القوة في سيرتي لهذه الوظيفة',
      'اقترح صياغة أفضل للملخص المهني',
      'ما المهارات المفقودة مقارنة بالإعلان؟',
    ],
    en: [
      'Summarize my key strengths for this role',
      'Suggest a stronger professional summary',
      'What missing skills should I highlight?',
    ],
  },
  prep: {
    ar: [
      'اقترح أسئلة STAR سلوكية لهذه الوظيفة',
      'كيف أجيب على سؤال نقاط الضعف؟',
      'ما الأسئلة الاستراتيجية للمحاور؟',
    ],
    en: [
      'Suggest STAR behavioral questions for this role',
      'How should I answer my weaknesses question?',
      'What strategic questions should I ask?',
    ],
  },
  tracker: {
    ar: [
      'رتّب أولويات طلبات التوظيف النشطة',
      'ما الخطوة القادمة لمرحلة المقابلة؟',
      'جهّز رسالة متابعة للتقديم',
    ],
    en: [
      'Prioritize my active job applications',
      'What is the next step for interview stage?',
      'Draft a follow-up message for my application',
    ],
  },
  workspace: {
    ar: [
      'كيف أبدأ في تحسين فرصي الوظيفية؟',
      'راجع اكتمال ملفي الشخصي',
      'اقترح وظائف مناسبة لخبراتي',
    ],
    en: [
      'How should I start improving my career prospects?',
      'Audit my profile completeness',
      'Recommend roles tailored to my experience',
    ],
  },
}

export function AgentCopilotDrawerBody({ children, className }: AgentCopilotDrawerBodyProps) {
  const { chat, locale, context } = useAgentCopilotDrawer()
  const isArabic = locale === 'ar'
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const suggestions =
    STARTER_SUGGESTIONS[context.page]?.[locale] || STARTER_SUGGESTIONS.workspace[locale]

  useEffect(() => {
    if (typeof messagesEndRef.current?.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [chat.messages, chat.toolSteps, chat.approvalQueue, chat.memoryFacts])

  const hasMessages = chat.messages && chat.messages.length > 0

  return (
    <div
      className={cn(
        'flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed text-start select-text',
        className,
      )}
    >
      {/* Empty State with Contextual Starters */}
      {!hasMessages && (
        <div className="py-6 px-2 text-center space-y-4">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[2px] bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground text-sm">
              {isArabic ? 'كيف يمكنني مساعدتك اليوم؟' : 'How can I assist you today?'}
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed max-w-xs mx-auto">
              {isArabic
                ? 'اطرح سؤالاً عن سيرتك الذاتية، تحضير المقابلات، أو إدارة طلبات التوظيف.'
                : 'Ask questions about your resume, interview prep, or application tracker.'}
            </p>
          </div>

          {/* Contextual prompt starter pills */}
          <div className="space-y-1.5 pt-2">
            <p className="text-[11px] font-medium text-muted-foreground/80 uppercase tracking-wider">
              {isArabic ? 'اقتراحات سريعة' : 'Quick Starters'}
            </p>
            <div className="flex flex-col gap-1.5 text-start">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => chat.sendMessage(suggestion)}
                  className="rounded-[2px] border border-border/80 bg-background/60 p-2 text-xs text-foreground/90 hover:bg-muted/60 hover:border-foreground/30 transition-colors text-start flex items-center justify-between group"
                >
                  <span>{suggestion}</span>
                  {isArabic ? (
                    <ChevronLeft className="h-3 w-3 text-muted-foreground group-hover:text-foreground shrink-0 ms-1" />
                  ) : (
                    <ChevronRight className="h-3 w-3 text-muted-foreground group-hover:text-foreground shrink-0 ms-1" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Render Message Stream */}
      {chat.messages.map((message) => {
        const isUser = message.role === 'user'

        return (
          <div
            key={message.id}
            className={cn('flex flex-col gap-2', isUser ? 'items-end' : 'items-start')}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
              {isUser ? (
                <>
                  <span>{isArabic ? 'أنت' : 'You'}</span>
                  <User className="h-3 w-3" />
                </>
              ) : (
                <>
                  <Bot className="h-3 w-3 text-primary" />
                  <span>{isArabic ? 'مساعد بوصلة' : 'Bosla Copilot'}</span>
                </>
              )}
            </div>

            <div
              className={cn(
                'rounded-[2px] px-3.5 py-2.5 max-w-[92%] leading-relaxed break-words whitespace-pre-wrap',
                isUser
                  ? 'bg-primary text-primary-foreground font-medium'
                  : 'bg-muted/50 border border-border text-foreground',
              )}
            >
              {/* Message text content */}
              {Array.isArray(message.parts) ? (
                message.parts.map((part, pIdx) => {
                  if (part.type === 'text') {
                    return <span key={pIdx}>{part.text}</span>
                  }
                  return null
                })
              ) : (
                <span>{(message as unknown as { content?: string }).content || ''}</span>
              )}
            </div>
          </div>
        )
      })}

      {/* Live Tool Badges */}
      {chat.toolSteps.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {chat.toolSteps.map((step) => (
            <AgentToolStepBadge
              key={step.toolCallId}
              step={step}
              locale={locale}
              onRetry={chat.retryToolStep}
            />
          ))}
        </div>
      )}

      {/* Human in the loop approval banners */}
      {chat.approvalQueue.map((req) => (
        <HitlApprovalBanner
          key={req.toolCallId}
          request={req}
          locale={locale}
          onApprove={chat.approveRequest}
          onReject={chat.rejectRequest}
        />
      ))}

      {/* Candidate Memory Fact chips */}
      {chat.memoryFacts.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            {isArabic ? 'حقائق مهنية مستخرجة' : 'Extracted Career Facts'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {chat.memoryFacts.map((fact) => (
              <MemoryFactPill
                key={fact.id}
                fact={fact}
                locale={locale}
                onAccept={chat.acceptMemoryFact}
                onDismiss={chat.rejectMemoryFact}
                onEdit={chat.editMemoryFact}
              />
            ))}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {chat.error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[2px] border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{chat.error.message || 'Stream error occurred'}</span>
        </div>
      )}

      {children}
      <div ref={messagesEndRef} />
    </div>
  )
}

export interface AgentCopilotDrawerFooterProps {
  className?: string
  placeholder?: string
}

export function AgentCopilotDrawerFooter({
  className,
  placeholder,
}: AgentCopilotDrawerFooterProps) {
  const { chat, locale } = useAgentCopilotDrawer()
  const isArabic = locale === 'ar'
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const isStreaming = chat.status === 'streaming' || chat.status === 'submitted'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isStreaming) return
    const textToSend = input.trim()
    setInput('')
    await chat.sendMessage(textToSend)
  }

  return (
    <footer
      className={cn('border-t border-border p-3 bg-muted/20 space-y-2 select-none', className)}
    >
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            placeholder ||
            (isArabic ? 'اكتب رسالتك للمساعد الذكي...' : 'Type message to copilot...')
          }
          disabled={isStreaming}
          className="flex-1 h-9 rounded-[2px] border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
        />

        {isStreaming ? (
          <button
            type="button"
            onClick={chat.stop}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-destructive transition-colors"
            title={isArabic ? 'إيقاف التوليد' : 'Stop generation'}
            aria-label={isArabic ? 'إيقاف' : 'Stop'}
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-40 transition-colors"
            title={isArabic ? 'إرسال' : 'Send message'}
            aria-label={isArabic ? 'إرسال' : 'Send'}
          >
            <Send className="h-3.5 w-3.5 rtl:-scale-x-100" />
          </button>
        )}

        {chat.messages.length > 0 && (
          <button
            type="button"
            onClick={chat.clearChat}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors"
            title={isArabic ? 'مسح المحادثة' : 'Clear conversation'}
            aria-label={isArabic ? 'مسح المحادثة' : 'Clear chat'}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </form>
    </footer>
  )
}

export const AgentCopilotDrawer = {
  Root: AgentCopilotDrawerRoot,
  Trigger: AgentCopilotDrawerTrigger,
  Content: AgentCopilotDrawerContent,
  Header: AgentCopilotDrawerHeader,
  Title: AgentCopilotDrawerTitle,
  Body: AgentCopilotDrawerBody,
  Footer: AgentCopilotDrawerFooter,
}

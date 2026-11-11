'use client'

import React, { useState, useEffect } from 'react'
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  RotateCw,
  Sparkles,
  ArrowRight,
  FileEdit,
  Search,
  BookmarkPlus,
  HelpCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AgentToolStep, ToolStepStatus } from '@/types/agent'
import { AGENT_TOOLS_REGISTRY } from '@/types/agent'

export interface AgentToolStepBadgeProps {
  step: AgentToolStep
  locale?: 'ar' | 'en'
  onRetry?: (toolCallId: string) => void
  className?: string
  showElapsed?: boolean
}

export function AgentToolStepBadge({
  step,
  locale = 'en',
  onRetry,
  className,
  showElapsed = true,
}: AgentToolStepBadgeProps) {
  const isArabic = locale === 'ar'
  const toolMeta = AGENT_TOOLS_REGISTRY[step.toolName]
  const isDirectional = toolMeta?.directionalIcon ?? false

  // Live timer for 'calling' status
  const [liveNow, setLiveNow] = useState<number>(() => Date.now())

  useEffect(() => {
    if (step.status !== 'calling') return
    const interval = setInterval(() => {
      setLiveNow(Date.now())
    }, 100)
    return () => clearInterval(interval)
  }, [step.status])

  // Compute elapsed time in milliseconds
  const getElapsedMs = (): number => {
    if (step.status === 'idle') return 0
    const start = step.startedAt || liveNow

    if (step.status === 'awaiting_approval') {
      return (step.approvalRequestedAt || start) - start
    }
    if (step.status === 'completed') {
      return (step.completedAt || start) - start
    }
    if (step.status === 'calling') {
      return Math.max(0, liveNow - start)
    }
    return (step.completedAt || liveNow) - start
  }

  const elapsedSeconds = (Math.max(0, getElapsedMs()) / 1000).toFixed(1)

  // Get tool specific icon
  const getToolIcon = () => {
    switch (step.toolName) {
      case 'tailorResumeSection':
        return <FileEdit className={cn('h-3.5 w-3.5', isDirectional && 'rtl:-scale-x-100')} />
      case 'inspectJobPosting':
        return <Search className="h-3.5 w-3.5" />
      case 'saveMemoryFact':
        return <BookmarkPlus className="h-3.5 w-3.5" />
      case 'suggestInterviewQuestions':
        return <HelpCircle className="h-3.5 w-3.5" />
      case 'updateApplicationStage':
        return <ArrowRight className={cn('h-3.5 w-3.5', isDirectional && 'rtl:-scale-x-100')} />
      default:
        return <Sparkles className="h-3.5 w-3.5" />
    }
  }

  // Localized status labels and colors
  const statusConfig: Record<
    ToolStepStatus,
    {
      label: { ar: string; en: string }
      bg: string
      text: string
      border: string
      indicator: React.ReactNode
    }
  > = {
    idle: {
      label: { ar: 'جاهز', en: 'Idle' },
      bg: 'bg-muted/50',
      text: 'text-muted-foreground',
      border: 'border-border/40',
      indicator: <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" />,
    },
    calling: {
      label: { ar: 'جارٍ الفحص...', en: 'Calling...' },
      bg: 'bg-blue-500/10 dark:bg-blue-400/10',
      text: 'text-blue-700 dark:text-blue-300',
      border: 'border-blue-500/30 dark:border-blue-400/30',
      indicator: <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" />,
    },
    awaiting_approval: {
      label: { ar: 'بانتظار الموافقة', en: 'Awaiting Approval' },
      bg: 'bg-amber-500/10 dark:bg-amber-400/10',
      text: 'text-amber-800 dark:text-amber-300',
      border: 'border-amber-500/30 dark:border-amber-400/30',
      indicator: <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />,
    },
    completed: {
      label: { ar: 'مكتمل', en: 'Completed' },
      bg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
      text: 'text-emerald-800 dark:text-emerald-300',
      border: 'border-emerald-500/30 dark:border-emerald-400/30',
      indicator: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />,
    },
    failed: {
      label: { ar: 'تعذر التنفيذ', en: 'Failed' },
      bg: 'bg-destructive/10',
      text: 'text-destructive',
      border: 'border-destructive/30',
      indicator: <AlertCircle className="h-3.5 w-3.5 text-destructive" />,
    },
  }

  const currentStatus = statusConfig[step.status]
  const toolLabel = toolMeta?.label[locale] || step.toolName

  return (
    <div
      role="status"
      aria-label={`${toolLabel} - ${currentStatus.label[locale]}`}
      data-testid="agent-tool-step-badge"
      data-status={step.status}
      data-tool={step.toolName}
      className={cn(
        'inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1 text-xs font-medium transition-colors select-none',
        currentStatus.bg,
        currentStatus.text,
        currentStatus.border,
        className,
      )}
    >
      <span className="flex items-center gap-1.5">
        {/* Tool Type Icon with selective RTL horizontal flipping */}
        <span className="inline-flex shrink-0 items-center justify-center text-current/80">
          {getToolIcon()}
        </span>

        {/* Localized Tool Name */}
        <span className="font-semibold text-foreground/90">{toolLabel}</span>
      </span>

      <span className="h-3 w-px bg-current/20" aria-hidden="true" />

      {/* Lifecycle Status & Symmetrical Indicator */}
      <span className="flex items-center gap-1 font-normal">
        <span className="shrink-0">{currentStatus.indicator}</span>
        <span>{currentStatus.label[locale]}</span>
      </span>

      {/* Elapsed Execution Time */}
      {showElapsed && step.status !== 'idle' && (
        <span className="ms-auto flex items-center gap-1 text-[11px] opacity-75 font-mono">
          <bdi>{elapsedSeconds}s</bdi>
        </span>
      )}

      {/* Retry Trigger on Failure */}
      {step.status === 'failed' && onRetry && (
        <button
          type="button"
          onClick={() => onRetry(step.toolCallId)}
          className="ms-1 inline-flex items-center gap-1 rounded-[2px] bg-destructive/15 px-1.5 py-0.5 text-[11px] font-semibold text-destructive hover:bg-destructive/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          aria-label={isArabic ? 'إعادة المحاولة' : 'Retry tool call'}
        >
          <RotateCw className="h-3 w-3" />
          <span>{isArabic ? 'إعادة' : 'Retry'}</span>
        </button>
      )}
    </div>
  )
}

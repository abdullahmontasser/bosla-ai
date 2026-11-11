'use client'

import React from 'react'
import { Check, X, Loader2, AlertTriangle, ShieldCheck, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HitlApprovalRequest } from '@/types/agent'

export interface HitlApprovalBannerProps {
  request: HitlApprovalRequest
  locale?: 'ar' | 'en'
  onApprove: (toolCallId: string) => void | Promise<unknown>
  onReject: (toolCallId: string) => void | Promise<unknown>
  className?: string
}

export function HitlApprovalBanner({
  request,
  locale = 'en',
  onApprove,
  onReject,
  className,
}: HitlApprovalBannerProps) {
  const isArabic = locale === 'ar'
  const { proposedChanges, status, isSaving, error } = request
  const isPending = status === 'pending'
  const isApproved = status === 'approved'
  const isRejected = status === 'rejected'

  const announcement = isApproved
    ? isArabic
      ? `تمت الموافقة وتطبيق التعديل على ${proposedChanges.targetLabel}`
      : `Approved and applied update to ${proposedChanges.targetLabel}`
    : isRejected
      ? isArabic
        ? `تم رفض التعديل على ${proposedChanges.targetLabel}`
        : `Rejected update to ${proposedChanges.targetLabel}`
      : isArabic
        ? `طلب موافقة جديد: ${request.actionTitle} على ${proposedChanges.targetLabel}`
        : `Approval requested: ${request.actionTitle} for ${proposedChanges.targetLabel}`

  return (
    <section
      role="region"
      aria-label={request.actionTitle}
      data-testid="hitl-approval-banner"
      data-tool-call-id={request.toolCallId}
      data-status={status}
      className={cn(
        'relative rounded-[2px] border transition-all duration-200 overflow-hidden text-start',
        isPending && 'border-amber-500/40 bg-amber-500/5 dark:bg-amber-400/5',
        isApproved && 'border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-400/5',
        isRejected && 'border-border/60 bg-muted/30 opacity-75',
        className,
      )}
    >
      {/* Screen Reader Live Region */}
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      {/* Top Banner Header */}
      <div className="flex items-center justify-between border-b border-inherit px-3.5 py-2.5 bg-background/50">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn(
              'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px]',
              isPending && 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
              isApproved && 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
              isRejected && 'bg-muted text-muted-foreground',
            )}
          >
            {isPending && <AlertTriangle className="h-3.5 w-3.5" />}
            {isApproved && <ShieldCheck className="h-3.5 w-3.5" />}
            {isRejected && <X className="h-3.5 w-3.5" />}
          </span>

          <div className="min-w-0">
            <h4 className="text-xs font-semibold text-foreground truncate flex items-center gap-1.5">
              <span>{request.actionTitle}</span>
              <span className="text-muted-foreground/60 font-normal">·</span>
              <span className="font-mono text-[11px] text-muted-foreground font-normal">
                <bdi>{proposedChanges.targetLabel}</bdi>
              </span>
            </h4>
          </div>
        </div>

        {/* Status Chip */}
        <div className="shrink-0 ms-2">
          {isPending && (
            <span className="inline-flex items-center rounded-[2px] border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              {isArabic ? 'بانتظار موافقتك' : 'Pending Approval'}
            </span>
          )}
          {isApproved && (
            <span className="inline-flex items-center rounded-[2px] border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              {isArabic ? 'تم التطبيق' : 'Applied'}
            </span>
          )}
          {isRejected && (
            <span className="inline-flex items-center rounded-[2px] border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {isArabic ? 'مرفوض' : 'Rejected'}
            </span>
          )}
        </div>
      </div>

      {/* Structured Diff View */}
      <div className="p-3.5 space-y-3">
        {request.description && (
          <p className="text-xs text-muted-foreground leading-relaxed">{request.description}</p>
        )}

        <div className="grid gap-2 text-xs">
          {/* Ground Truth Before State (if available) */}
          {proposedChanges.before !== undefined && proposedChanges.before !== '' && (
            <div className="rounded-[2px] border border-rose-500/20 bg-rose-500/5 dark:bg-rose-950/20 p-2.5 text-foreground/80">
              <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-rose-600 dark:text-rose-400">
                <span>{isArabic ? 'الحالي في بيئة العمل' : 'Current Snapshot'}</span>
                <span className="font-mono text-muted-foreground/70">
                  <bdi>{proposedChanges.targetPath}</bdi>
                </span>
              </div>
              <div className="font-mono text-[11px] leading-relaxed line-through decoration-rose-500/50 break-words whitespace-pre-wrap">
                <bdi>{proposedChanges.before}</bdi>
              </div>
            </div>
          )}

          {/* Proposed After State */}
          <div className="rounded-[2px] border border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-950/20 p-2.5 text-foreground">
            <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="flex items-center gap-1">
                <span>{isArabic ? 'المقترح بعد التطبيق' : 'Proposed Update'}</span>
                <ArrowRight className="h-3 w-3 rtl:-scale-x-100 opacity-60" />
              </span>
              <span className="font-mono text-muted-foreground/70">
                <bdi>{proposedChanges.targetPath}</bdi>
              </span>
            </div>
            <div className="font-mono text-[11px] leading-relaxed break-words whitespace-pre-wrap text-emerald-950 dark:text-emerald-100">
              <bdi>{proposedChanges.after}</bdi>
            </div>
          </div>
        </div>

        {/* Error message upon optimistic rollback or failure */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-1.5 rounded-[2px] border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        {isPending && (
          <div className="flex items-center justify-end gap-2 pt-1 border-t border-inherit">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onReject(request.toolCallId)}
              className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span>{isArabic ? 'رفض' : 'Reject'}</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => onApprove(request.toolCallId)}
              className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-emerald-600 bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-50 transition-colors"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{isArabic ? 'جارٍ التطبيق...' : 'Applying...'}</span>
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>{isArabic ? 'موافقة وتطبيق' : 'Approve & Apply'}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

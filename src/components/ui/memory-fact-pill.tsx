'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
  Check,
  X,
  Edit2,
  BookmarkCheck,
  Loader2,
  Briefcase,
  DollarSign,
  Wrench,
  Compass,
  History,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MemoryCategory, MemoryFact } from '@/types/agent'

export interface MemoryFactPillProps {
  fact: MemoryFact
  locale?: 'ar' | 'en'
  onAccept: (factId: string) => void | Promise<unknown>
  onDismiss: (factId: string) => void | Promise<unknown>
  onEdit?: (factId: string, newValue: string) => void
  className?: string
}

const CATEGORY_CONFIG: Record<
  MemoryCategory,
  {
    label: { ar: string; en: string }
    icon: React.ComponentType<{ className?: string }>
    bg: string
    text: string
    border: string
  }
> = {
  skill: {
    label: { ar: 'مهارة', en: 'Skill' },
    icon: Wrench,
    bg: 'bg-indigo-500/10 dark:bg-indigo-400/10',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-500/25',
  },
  target_role: {
    label: { ar: 'الهدف الوظيفي', en: 'Target Role' },
    icon: Briefcase,
    bg: 'bg-blue-500/10 dark:bg-blue-400/10',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-500/25',
  },
  salary: {
    label: { ar: 'الراتب المتوقع', en: 'Salary' },
    icon: DollarSign,
    bg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-500/25',
  },
  experience: {
    label: { ar: 'خبرة سابقة', en: 'Experience' },
    icon: History,
    bg: 'bg-amber-500/10 dark:bg-amber-400/10',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-500/25',
  },
  preference: {
    label: { ar: 'تفضيل وظيفي', en: 'Preference' },
    icon: Compass,
    bg: 'bg-purple-500/10 dark:bg-purple-400/10',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-500/25',
  },
}

export function MemoryFactPill({
  fact,
  locale = 'en',
  onAccept,
  onDismiss,
  onEdit,
  className,
}: MemoryFactPillProps) {
  const isArabic = locale === 'ar'
  const config = CATEGORY_CONFIG[fact.category] || CATEGORY_CONFIG.skill
  const Icon = config.icon

  const [isEditing, setIsEditing] = useState(false)
  const [draftValue, setDraftValue] = useState(fact.value)
  const [editError, setEditError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSaveEdit = () => {
    const trimmed = draftValue.trim()
    if (!trimmed) {
      setEditError(isArabic ? 'القيمة لا يمكن أن تكون فارغة' : 'Value cannot be empty')
      return
    }
    setEditError(null)
    setIsEditing(false)
    if (onEdit) {
      onEdit(fact.id, trimmed)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveEdit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setIsEditing(false)
      setDraftValue(fact.value)
      setEditError(null)
    }
  }

  const isPending = fact.status === 'pending'
  const isAccepted = fact.status === 'accepted'
  const isRejected = fact.status === 'rejected'

  return (
    <div
      role="group"
      aria-label={`${config.label[locale]}: ${fact.key}`}
      data-testid="memory-fact-pill"
      data-fact-id={fact.id}
      data-category={fact.category}
      data-status={fact.status}
      data-source-message-id={fact.sourceMessageId}
      data-created-at={fact.createdAt}
      className={cn(
        'inline-flex flex-wrap items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-xs transition-colors select-none text-start',
        isPending && 'border-border bg-card shadow-2xs hover:border-foreground/30',
        isAccepted &&
          'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100',
        isRejected && 'border-border/60 bg-muted/40 opacity-60 line-through',
        className,
      )}
    >
      {/* Category chip */}
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 text-[10px] font-semibold',
          config.bg,
          config.text,
          config.border,
        )}
      >
        <Icon className="h-3 w-3 shrink-0" />
        <span>{config.label[locale]}</span>
      </span>

      {/* Fact key & value */}
      <div className="flex items-center gap-1 min-w-0">
        <span className="font-medium text-muted-foreground text-[11px]">
          <bdi>{fact.key}:</bdi>
        </span>

        {isEditing ? (
          <div className="inline-flex items-center gap-1">
            <input
              ref={inputRef}
              type="text"
              value={draftValue}
              onChange={(e) => {
                setDraftValue(e.target.value)
                if (editError) setEditError(null)
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                'h-6 rounded-[2px] border bg-background px-1.5 text-xs text-foreground font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                editError ? 'border-destructive' : 'border-border',
              )}
              aria-label={isArabic ? 'تعديل القيمة' : 'Edit value'}
            />
            {editError && (
              <span role="alert" className="text-[10px] text-destructive font-medium">
                {editError}
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveEdit}
              className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label={isArabic ? 'حفظ' : 'Save'}
            >
              <Check className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false)
                setDraftValue(fact.value)
                setEditError(null)
              }}
              className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-muted text-muted-foreground hover:bg-muted/80"
              aria-label={isArabic ? 'إلغاء' : 'Cancel'}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <span className="font-semibold text-foreground text-xs truncate max-w-[180px]">
            <bdi>{fact.value}</bdi>
          </span>
        )}
      </div>

      {/* Accepted indicator */}
      {fact.error && (
        <span role="alert" className="text-xs text-destructive">
          {fact.error}
        </span>
      )}
      {isAccepted && (
        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300 ms-1">
          <BookmarkCheck className="h-3 w-3" />
          <span>{isArabic ? 'حُفظ بالملف' : 'Saved'}</span>
        </span>
      )}

      {/* Action buttons (only in pending mode when not editing) */}
      {isPending && !isEditing && (
        <div className="flex items-center gap-1 ms-1 shrink-0">
          {onEdit && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              title={isArabic ? 'تعديل القيمة' : 'Edit value'}
              aria-label={isArabic ? 'تعديل' : 'Edit'}
            >
              <Edit2 className="h-2.5 w-2.5" />
            </button>
          )}

          <button
            type="button"
            disabled={fact.isSaving}
            onClick={() => onAccept(fact.id)}
            className="inline-flex h-5 items-center gap-1 rounded-[2px] bg-emerald-600 px-1.5 text-[10px] font-semibold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 disabled:opacity-50"
            title={isArabic ? 'حفظ في الملف الشخصي' : 'Accept into profile'}
            aria-label={isArabic ? 'حفظ' : 'Accept'}
          >
            {fact.isSaving ? (
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
            ) : (
              <Check className="h-2.5 w-2.5" />
            )}
            <span>{isArabic ? 'حفظ' : 'Accept'}</span>
          </button>

          <button
            type="button"
            disabled={fact.isSaving}
            onClick={() => onDismiss(fact.id)}
            className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] text-muted-foreground hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
            title={isArabic ? 'تجاهل' : 'Dismiss'}
            aria-label={isArabic ? 'تجاهل' : 'Dismiss'}
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  )
}

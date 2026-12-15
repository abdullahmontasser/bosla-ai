import { Sparkles, FileText, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function DuplicateWarning(model: Pick<StudioDraft, 'history' | 'brief' | 'locale'>) {
  const { existingRoleWarning, setExistingRoleWarning, applyHistoryItem } = model.history
  const { onStartTailoring } = model.brief
  const { isArabic } = model.locale
  return (
    <>
      {existingRoleWarning && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-xs text-foreground space-y-3 animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-start gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="size-3.5" aria-hidden />
            </span>
            <div className="space-y-1">
              <p className="font-semibold text-sm">
                {isArabic
                  ? 'لديك سيرة مخصصة لهذه الوظيفة بالفعل'
                  : 'You already have a tailored resume for this role'}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {isArabic
                  ? `وجدنا نسخة سابقة لوظيفة "${existingRoleWarning.jobTitle}" في ${existingRoleWarning.companyName}. يمكنك فتحها للاحتفاظ بتعديلاتك، أو إنشاء نسخة جديدة من ملفك المحدّث.`
                  : `We found an earlier version for "${existingRoleWarning.jobTitle}" at ${existingRoleWarning.companyName}. Open it to keep your previous edits, or create a fresh version from your latest profile.`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 ps-9 pt-1 flex-wrap">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                const item = existingRoleWarning
                setExistingRoleWarning(null)
                applyHistoryItem(item)
              }}
              className="h-8 text-xs px-3 font-semibold rounded-lg shadow-xs cursor-pointer"
            >
              <FileText className="size-3.5" aria-hidden />
              {isArabic ? 'فتح السيرة السابقة' : 'Open existing resume'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setExistingRoleWarning(null)
                onStartTailoring(true)
              }}
              className="h-8 text-xs px-3 font-semibold rounded-lg cursor-pointer"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              {isArabic ? 'إنشاء نسخة جديدة' : 'Create a fresh version'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setExistingRoleWarning(null)}
              className="h-8 text-xs px-3 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {isArabic ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}

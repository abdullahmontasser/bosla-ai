import { ChevronRight, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'

export function ResumeFooter({
  goToStep,
  isArabic,
}: {
  goToStep: StudioDraft['navigation']['goToStep']
  isArabic: boolean
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-5 border-t border-border/70">
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={() => goToStep('intake')}
        className="gap-2 text-xs font-semibold cursor-pointer border-border/80"
      >
        <ChevronLeft className="rtl:rotate-180 h-4 w-4" />
        <span>{isArabic ? 'العودة لبيانات الوظيفة' : 'Back to Job Brief'}</span>
      </Button>

      <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
        <span>Phase 03 of 06</span>
        <span>·</span>
        <span className="text-foreground font-semibold">Living Resume Canvas</span>
      </div>

      <Button
        type="button"
        size="lg"
        onClick={() => goToStep('ats')}
        className="gap-2 px-8 text-xs sm:text-sm font-semibold cursor-pointer shadow-sm bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <span>
          {isArabic ? 'التالي: تدقيق الكلمات المفتاحية (ATS)' : 'Next: ATS Keyword Audit'}
        </span>
        <ChevronRight className="rtl:rotate-180 h-4 w-4" />
      </Button>
    </div>
  )
}

import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import { Textarea } from '@/components/ui/textarea'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ResumeSummary(model: Pick<StudioDraft, 'stream' | 'editor' | 'locale'>) {
  const { customSummary, setCustomSummary } = model.stream
  const { isEditingSummary, setIsEditingSummary } = model.editor
  const { isArabic } = model.locale
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
            {isArabic ? 'الملخص التنفيذي المخصص' : 'Executive Summary'}
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsEditingSummary((prev) => !prev)}
            className="h-6 text-[10px] px-2 cursor-pointer"
          >
            {isEditingSummary
              ? isArabic
                ? 'حفظ التعديل'
                : 'Save'
              : isArabic
                ? 'تعديل مباشر'
                : 'Edit Inline'}
          </Button>
          <Badge variant="secondary" className="text-[10px]">
            {isArabic ? 'مخصص للدور' : 'Role-Aligned'}
          </Badge>
        </div>
      </div>

      {isEditingSummary ? (
        <div className="space-y-2">
          <Textarea
            rows={4}
            value={customSummary}
            onChange={(e) => setCustomSummary(e.target.value)}
            className="text-xs leading-relaxed font-sans bg-muted/20 border-border/60"
          />
          <div className="flex justify-between items-center text-[10px] text-muted-foreground font-mono">
            <span>{customSummary.length} characters (recommended 150-400)</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditingSummary(false)}
              className="h-6 text-[10px]"
            >
              {isArabic ? 'تم' : 'Done'}
            </Button>
          </div>
        </div>
      ) : (
        <p
          onClick={() => setIsEditingSummary(true)}
          className="text-xs leading-relaxed font-sans bg-muted/20 border border-border/60 p-3 rounded-lg text-foreground cursor-pointer hover:border-primary/50 transition-colors"
          title={isArabic ? 'انقر للتعديل' : 'Click to edit summary'}
        >
          {customSummary}
        </p>
      )}
    </div>
  )
}

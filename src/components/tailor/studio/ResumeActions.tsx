import { Sparkles, FileText, Download, SplitSquareVertical, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ResumeActions(
  model: Pick<StudioDraft, 'suggestions' | 'pdf' | 'navigation' | 'brief' | 'locale'>,
) {
  const { handleAcceptAllSuggestions, pendingSuggestionEntries } = model.suggestions
  const { isDownloadingPdf, handleDownloadPdf } = model.pdf
  const { resumeViewMode, setResumeViewMode } = model.navigation
  const { tailoredResumeId } = model.brief
  const { isArabic } = model.locale
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {pendingSuggestionEntries.length > 0 && (
        <Button
          type="button"
          size="sm"
          onClick={handleAcceptAllSuggestions}
          className="h-7 gap-1.5 text-xs font-semibold cursor-pointer shadow-xs"
          title={
            isArabic
              ? 'قبول كل اقتراحات الذكاء الاصطناعي في جميع أقسام السيرة'
              : 'Apply every open AI suggestion across all resume sections'
          }
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          <span>
            {isArabic
              ? `قبول كل التحسينات (${pendingSuggestionEntries.length})`
              : `Accept all AI fixes (${pendingSuggestionEntries.length})`}
          </span>
        </Button>
      )}

      <div className="flex items-center rounded-lg border border-border/70 p-0.5 bg-muted/30">
        <button
          type="button"
          onClick={() => setResumeViewMode('document')}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            resumeViewMode === 'document'
              ? 'bg-card text-foreground shadow-xs font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <FileText className="h-3 w-3" />
          <span>{isArabic ? 'عرض السيرة الحية' : 'Living Canvas'}</span>
        </button>
        <button
          type="button"
          onClick={() => setResumeViewMode('diff')}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            resumeViewMode === 'diff'
              ? 'bg-card text-foreground shadow-xs font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <SplitSquareVertical className="h-3 w-3" />
          <span>{isArabic ? 'مقارنة قبل وبعد' : 'Compare Diff'}</span>
        </button>
      </div>

      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isDownloadingPdf || !tailoredResumeId}
        onClick={handleDownloadPdf}
        className="h-7 gap-1.5 text-xs font-semibold cursor-pointer border-border/80 hover:bg-accent"
      >
        {isDownloadingPdf ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        <span>{isArabic ? 'تصدير PDF مباشر' : 'Export PDF'}</span>
      </Button>
    </div>
  )
}

import { Sparkles, Check, X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function BulletSuggestionPanel(
  model: Pick<StudioDraft, 'stream' | 'suggestions' | 'locale'> & { idx: number },
) {
  const { acceptedSuggestions, dismissedSuggestions } = model.stream
  const { handleAcceptSuggestion, handleDismissSuggestion, pendingSuggestionEntries } =
    model.suggestions
  const { isArabic } = model.locale
  const { idx } = model
  const suggestion = pendingSuggestionEntries.find((entry) => entry.idx === idx)?.suggestion
  const isAccepted = acceptedSuggestions.has(idx)
  const isDismissed = dismissedSuggestions.has(idx)
  return (
    <>
      {suggestion && !isAccepted && !isDismissed && (
        <div className="ms-6 p-3 rounded-lg border border-primary/30 bg-primary/5 space-y-2 animate-in slide-in-from-top-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-primary flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {isArabic ? 'اقتراح ذكي بالصيغة القياسية:' : `AI Suggestion (${suggestion.label}):`}
            </span>
            <Badge
              variant="outline"
              className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
            >
              +{suggestion.delta}% ATS Match
            </Badge>
          </div>

          <p className="text-xs text-foreground/90 font-serif leading-relaxed italic bg-background/50 p-2 rounded border border-border/40">
            &ldquo;{suggestion.text}&rdquo;
          </p>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleDismissSuggestion(idx)}
              className="text-[11px] text-muted-foreground hover:text-foreground px-2 py-1 rounded transition-colors cursor-pointer flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              <span>{isArabic ? 'تجاهل' : 'Dismiss'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAcceptSuggestion(idx, suggestion)}
              className="text-[11px] font-semibold text-primary-foreground bg-primary hover:bg-primary/90 px-3 py-1 rounded shadow-xs transition-colors cursor-pointer flex items-center gap-1"
            >
              <Check className="h-3 w-3 stroke-[3]" />
              <span>
                {isArabic
                  ? `قبول التعديل (+${suggestion.delta}%)`
                  : `Accept (+${suggestion.delta}% ATS)`}
              </span>
            </button>
          </div>
        </div>
      )}

      {isAccepted && (
        <div className="ms-6 text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
          <Check className="h-3 w-3 stroke-[3]" />
          <span>
            {isArabic
              ? 'تم قبول التحسين ودمجه بالسيرة الذاتية'
              : 'AI optimization accepted & active'}
          </span>
        </div>
      )}
    </>
  )
}

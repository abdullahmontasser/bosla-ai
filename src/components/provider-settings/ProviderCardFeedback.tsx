import { Button } from '@/components/ui/button'
import { AlertCircle, Check, RefreshCw } from 'lucide-react'
import type { ProviderCardViewProps } from './useProviderCard'

export function ProviderCardFeedback({ state, dictionary }: ProviderCardViewProps) {
  const { isCorrupted, successMessage, errorMessage, showFallbackBanner, handleUseFallbackModels } =
    state
  return (
    <>
      {/* Corrupted alert */}
      {isCorrupted && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 text-xs rounded border border-destructive/30 bg-destructive/10 text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{dictionary.corrupted}</span>
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 p-2.5 text-xs rounded border border-success/30 bg-success/10 text-success"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error message */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 p-2.5 text-xs rounded border border-destructive/30 bg-destructive/10 text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{errorMessage}</span>
        </div>
      )}

      {/* Fallback models notification banner */}
      {showFallbackBanner && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-2.5 text-xs rounded border border-secondary bg-secondary/50">
          <span>{dictionary.fallbackNotice}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseFallbackModels}
            className="text-xs h-7 shrink-0"
          >
            <RefreshCw className="h-3 w-3 me-1" />
            {dictionary.retry}
          </Button>
        </div>
      )}
    </>
  )
}

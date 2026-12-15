import { AlertCircle } from 'lucide-react'
import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function PdfError({
  pdf,
  locale,
  navigation,
  step,
}: Pick<StudioDraft, 'pdf' | 'locale' | 'navigation'> & { step: 'resume' | 'export' }) {
  const { pdfExportError, setPdfExportError } = pdf
  const { isArabic } = locale
  if (navigation.currentStep !== step || !pdfExportError) return null
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-2 p-3 text-xs rounded-lg border border-destructive/40 bg-destructive/10 text-destructive animate-in fade-in"
    >
      <div className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{pdfExportError}</span>
      </div>
      <button
        type="button"
        onClick={() => setPdfExportError(null)}
        className="text-xs underline hover:no-underline cursor-pointer"
      >
        {isArabic ? 'إغلاق' : 'Dismiss'}
      </button>
    </div>
  )
}

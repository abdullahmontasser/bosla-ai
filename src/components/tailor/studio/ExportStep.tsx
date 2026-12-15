import { Download, ChevronLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { ExportStatus } from './ExportStatus'
import { StyleControls } from './StyleControls'
import { PdfPreview } from './PdfPreview'
export function ExportStep(
  model: Pick<
    StudioDraft,
    'pdf' | 'navigation' | 'locale' | 'brief' | 'styles' | 'editor' | 'stream' | 'skills'
  >,
) {
  const { isDownloadingPdf, handleDownloadPdf } = model.pdf
  const { currentStep, goToStep, animationClass } = model.navigation
  const { isArabic } = model.locale
  return (
    <div
      key="export"
      className={currentStep === 'export' ? `space-y-6 ${animationClass}` : 'hidden'}
    >
      <ExportStatus
        navigation={model.navigation}
        pdf={model.pdf}
        brief={model.brief}
        locale={model.locale}
      />

      <StyleControls pdf={model.pdf} locale={model.locale} />

      <PdfPreview
        pdf={model.pdf}
        styles={model.styles}
        brief={model.brief}
        locale={model.locale}
        editor={model.editor}
        stream={model.stream}
        skills={model.skills}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-5 border-t border-border/70">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => goToStep('outreach')}
          className="gap-2 text-xs font-semibold cursor-pointer border-border/80"
        >
          <ChevronLeft className="rtl:rotate-180 h-4 w-4" />
          <span>{isArabic ? 'العودة للرسائل' : 'Back to Outreach'}</span>
        </Button>

        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <span>Phase 06 of 06</span>
          <span>·</span>
          <span className="text-foreground font-semibold">15 Single-Column ATS Layouts</span>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            size="lg"
            disabled={isDownloadingPdf}
            onClick={handleDownloadPdf}
            className="gap-2 px-8 text-xs sm:text-sm font-semibold cursor-pointer shadow-sm bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isDownloadingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>
              {isDownloadingPdf
                ? isArabic
                  ? 'جاري تحضير ملف PDF...'
                  : 'Generating PDF...'
                : isArabic
                  ? 'تنزيل ملف PDF المتجه'
                  : 'Download Vector PDF'}
            </span>
          </Button>
        </div>
      </div>
    </div>
  )
}

import { PdfError } from './PdfError'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ExportStatus(model: Pick<StudioDraft, 'pdf' | 'brief' | 'locale' | 'navigation'>) {
  const {
    canvasFont,
    canvasAccentColor,
    canvasDensity,
    isDownloadingPdf,
    handleDownloadPdf,
    currentTemplateDef,
    activeColorName,
  } = model.pdf
  const { tailoredResumeId } = model.brief
  const { isArabic } = model.locale
  return (
    <div className="rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold tracking-tight text-foreground font-serif">
              {isArabic ? 'جاهز للتصدير كملف PDF رقمي' : 'Ready for Vector PDF Export'}
            </h3>
            <Badge
              variant="outline"
              className="text-[10px] text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
            >
              100% Parser Compliant
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
            <span>
              {isArabic
                ? `القالب المحدد: ${currentTemplateDef.nameAr}`
                : `Active: ${currentTemplateDef.nameEn}`}
            </span>
            <span>•</span>
            <span className="capitalize">{canvasFont}</span>
            <span>•</span>
            <span className="capitalize">
              {isArabic
                ? canvasDensity === 'compact'
                  ? 'كثافة مدمجة'
                  : canvasDensity === 'relaxed'
                    ? 'كثافة مريحة'
                    : 'كثافة متوازنة'
                : `${canvasDensity} density`}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-border shadow-xs"
                style={{ backgroundColor: canvasAccentColor }}
              />
              <span className="text-[11px] font-mono">{activeColorName}</span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            size="lg"
            disabled={isDownloadingPdf || !tailoredResumeId}
            onClick={handleDownloadPdf}
            data-testid="pdf-export-btn"
            className="gap-2 px-8 text-xs sm:text-sm font-semibold cursor-pointer shadow-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-transform active:scale-[0.99]"
          >
            {isDownloadingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>
              {isDownloadingPdf
                ? isArabic
                  ? 'جاري التوليد والتنزيل...'
                  : 'Generating Vector PDF...'
                : isArabic
                  ? 'تنزيل السيرة الذاتية (PDF)'
                  : 'Download Vector PDF'}
            </span>
          </Button>
        </div>
      </div>

      <PdfError step="export" pdf={model.pdf} locale={model.locale} navigation={model.navigation} />
    </div>
  )
}

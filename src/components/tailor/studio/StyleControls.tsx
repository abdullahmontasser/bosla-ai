import { Edit3, Sliders } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { TemplateGrid } from './TemplateGrid'
import { CanvasFont } from './CanvasFont'
import { CanvasAccent } from './CanvasAccent'
import { CanvasDensity } from './CanvasDensity'
import { CanvasPages } from './CanvasPages'
export function StyleControls(model: Pick<StudioDraft, 'pdf' | 'locale'>) {
  const { isCanvasEditing, currentTemplateDef } = model.pdf
  const { isArabic } = model.locale
  return (
    <details
      open
      className="group rounded-xl border border-border/70 bg-card p-4 transition-all space-y-4"
    >
      <summary className="flex items-center justify-between cursor-pointer text-xs font-semibold select-none text-foreground">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-primary" />
          <span>
            {isArabic
              ? 'تخصيص القوالب والألوان والخطوط (15 قالباً)'
              : 'Customize Template, Colors & Typography (15 ATS Templates)'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground group-open:rotate-180 transition-transform">
          ▼
        </span>
      </summary>

      <div className="space-y-4 pt-2 border-t border-border/40">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <h3 className="text-xs font-bold text-foreground">
            {isArabic
              ? 'اختر من بين 15 قالباً معتمداً لأنظمة ATS'
              : 'Choose from 15 ATS-Proven Vector Templates'}
          </h3>
          <span className="text-[11px] font-mono">{currentTemplateDef.traitsEn}</span>
        </div>

        <TemplateGrid pdf={model.pdf} locale={model.locale} />

        <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <CanvasFont pdf={model.pdf} locale={model.locale} />

            <CanvasAccent pdf={model.pdf} locale={model.locale} />

            <CanvasDensity pdf={model.pdf} locale={model.locale} />

            <CanvasPages pdf={model.pdf} locale={model.locale} />
          </div>

          {isCanvasEditing && (
            <div className="rounded-lg bg-primary/10 border border-primary/20 p-2 text-xs text-primary flex items-center gap-2">
              <Edit3 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isArabic
                  ? 'وضع التعديل المباشر نشط: انقر وعدل الاسم، الملخص، وبيانات التواصل وبنود الإنجازات مباشرة قبل التصدير.'
                  : 'Live Canvas Edit Mode: Edit your name, headline, summary, contacts, and bullet points directly on the paper canvas before exporting.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </details>
  )
}

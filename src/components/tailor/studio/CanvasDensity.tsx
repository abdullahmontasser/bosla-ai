import { Sliders } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function CanvasDensity(model: Pick<StudioDraft, 'pdf' | 'locale'>) {
  const { canvasDensity, setCanvasDensity } = model.pdf
  const { isArabic } = model.locale
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground font-semibold flex items-center gap-1">
        <Sliders className="h-3.5 w-3.5" />
        <span>{isArabic ? 'الكثافة:' : 'Density:'}</span>
      </span>
      <div
        role="radiogroup"
        aria-label={isArabic ? 'كثافة المسافات والخطوط' : 'Spacing density'}
        className="flex items-center rounded-lg border border-border/70 p-0.5 bg-card"
      >
        <button
          type="button"
          role="radio"
          aria-checked={canvasDensity === 'compact'}

          title={
            isArabic
              ? 'مدمج: يقلل الهوامش والمسافات لضبط المحتوى في صفحة واحدة'
              : 'Compact: Reduces page padding & margins to fit dense experience onto 1 page'
          }
          onClick={() => setCanvasDensity('compact')}
          className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer transition-colors ${
            canvasDensity === 'compact'
              ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isArabic ? 'مدمج' : 'Compact'}
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={canvasDensity === 'balanced'}

          title={
            isArabic
              ? 'متوازن: التنسيق القياسي لنظم تتبع المتقدمين ATS'
              : 'Balanced: Standard ATS vertical rhythm and margins'
          }
          onClick={() => setCanvasDensity('balanced')}
          className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer transition-colors ${
            canvasDensity === 'balanced'
              ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isArabic ? 'متوازن' : 'Balanced'}
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={canvasDensity === 'relaxed'}

          title={
            isArabic
              ? 'مريح: مسافات وارتفاع أسطر أوسع لقراءة تنفيذية فاخرة'
              : 'Relaxed: Spacious margins & generous line heights for executive readability'
          }
          onClick={() => setCanvasDensity('relaxed')}
          className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer transition-colors ${
            canvasDensity === 'relaxed'
              ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {isArabic ? 'مريح' : 'Relaxed'}
        </button>
      </div>
    </div>
  )
}

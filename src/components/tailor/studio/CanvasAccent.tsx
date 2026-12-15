import { Plus, Palette } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function CanvasAccent(model: Pick<StudioDraft, 'pdf' | 'locale'>) {
  const { canvasAccentColor, setCanvasAccentColor, colorSwatches } = model.pdf
  const { isArabic } = model.locale
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground font-semibold flex items-center gap-1">
        <Palette className="h-3.5 w-3.5" />
        <span>{isArabic ? 'اللون:' : 'Color:'}</span>
      </span>
      <div
        className="flex items-center gap-1.5 flex-wrap"
        role="group"
        aria-label={isArabic ? 'لوحة الألوان' : 'Color Palette'}
      >
        {colorSwatches.map((c) => {
          const isPressed = canvasAccentColor.toLowerCase() === c.hex.toLowerCase()
          return (
            <button
              key={c.hex}
              type="button"
              onClick={() => setCanvasAccentColor(c.hex)}
              title={isArabic ? c.nameAr : c.nameEn}
              aria-label={isArabic ? c.nameAr : c.nameEn}
              aria-pressed={isPressed}
              className={`h-5 w-5 rounded-full transition-all cursor-pointer border ${
                isPressed
                  ? 'ring-2 ring-primary ring-offset-2 scale-110 border-primary shadow-xs'
                  : 'border-border/60 opacity-85 hover:opacity-100 hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          )
        })}

        <label
          className="relative flex items-center justify-center h-5 w-5 rounded-full border border-dashed border-border/80 hover:border-primary hover:scale-105 cursor-pointer transition-all"
          title={isArabic ? 'اختيار لون مخصص...' : 'Custom color picker...'}
          aria-label={isArabic ? 'اختيار لون مخصص' : 'Custom color picker'}
        >
          <input
            type="color"
            value={canvasAccentColor}
            onChange={(e) => setCanvasAccentColor(e.target.value)}
            className="sr-only"
          />
          <Plus className="h-2.5 w-2.5 text-muted-foreground" />
        </label>
      </div>
    </div>
  )
}

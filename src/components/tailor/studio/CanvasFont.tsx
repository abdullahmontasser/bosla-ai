import { Edit3, Type } from 'lucide-react'
import { Button } from '@/components/ui/button'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function CanvasFont(model: Pick<StudioDraft, 'pdf' | 'locale'>) {
  const { canvasFont, setCanvasFont, isCanvasEditing, setIsCanvasEditing } = model.pdf
  const { isArabic } = model.locale
  return (
    <>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={isCanvasEditing ? 'default' : 'outline'}
          onClick={() => setIsCanvasEditing((prev) => !prev)}
          className="h-7 text-xs gap-1.5 cursor-pointer font-medium shadow-xs"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>
            {isCanvasEditing
              ? isArabic
                ? 'إنهاء التعديل المباشر ✓'
                : 'Done Editing ✓'
              : isArabic
                ? 'تعديل السيرة في الكانفاس'
                : 'Edit Canvas Directly'}
          </span>
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-muted-foreground font-semibold flex items-center gap-1">
          <Type className="h-3.5 w-3.5" />
          <span>{isArabic ? 'الخط:' : 'Font:'}</span>
        </span>
        <div className="flex items-center rounded-lg border border-border/70 p-0.5 bg-card">
          <button
            type="button"
            onClick={() => setCanvasFont('sans')}
            className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer font-sans ${
              canvasFont === 'sans'
                ? 'bg-primary text-primary-foreground font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Sans
          </button>
          <button
            type="button"
            onClick={() => setCanvasFont('serif')}
            className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer font-serif ${
              canvasFont === 'serif'
                ? 'bg-primary text-primary-foreground font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Serif
          </button>
          <button
            type="button"
            onClick={() => setCanvasFont('mono')}
            className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer font-mono ${
              canvasFont === 'mono'
                ? 'bg-primary text-primary-foreground font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Mono
          </button>
        </div>
      </div>
    </>
  )
}

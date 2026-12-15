import { Layers } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function CanvasPages(model: Pick<StudioDraft, 'pdf' | 'locale'>) {
  const { canvasPageMode, setCanvasPageMode, activePageView, setActivePageView } = model.pdf
  const { isArabic } = model.locale
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground font-semibold flex items-center gap-1">
        <Layers className="h-3.5 w-3.5" />
        <span>{isArabic ? 'الصفحات:' : 'Pages:'}</span>
      </span>
      <div className="flex items-center rounded-lg border border-border/70 p-0.5 bg-card">
        <button
          type="button"
          onClick={() => setCanvasPageMode('1-page')}
          className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
            canvasPageMode === '1-page'
              ? 'bg-primary text-primary-foreground font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          1 Page
        </button>
        <button
          type="button"
          onClick={() => setCanvasPageMode('2-pages')}
          className={`px-2 py-0.5 text-[11px] font-medium rounded cursor-pointer ${
            canvasPageMode === '2-pages'
              ? 'bg-primary text-primary-foreground font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          2 Pages
        </button>
      </div>

      {canvasPageMode === '2-pages' && (
        <div className="flex items-center rounded-lg border border-border/70 p-0.5 bg-card ms-1">
          <button
            type="button"
            onClick={() => setActivePageView('both')}
            className={`px-2 py-0.5 text-[10px] font-medium rounded cursor-pointer ${
              activePageView === 'both'
                ? 'bg-secondary text-foreground font-bold'
                : 'text-muted-foreground'
            }`}
          >
            {isArabic ? 'معاينة الكل' : 'Both'}
          </button>
          <button
            type="button"
            onClick={() => setActivePageView('page1')}
            className={`px-2 py-0.5 text-[10px] font-medium rounded cursor-pointer ${
              activePageView === 'page1'
                ? 'bg-secondary text-foreground font-bold'
                : 'text-muted-foreground'
            }`}
          >
            P1
          </button>
          <button
            type="button"
            onClick={() => setActivePageView('page2')}
            className={`px-2 py-0.5 text-[10px] font-medium rounded cursor-pointer ${
              activePageView === 'page2'
                ? 'bg-secondary text-foreground font-bold'
                : 'text-muted-foreground'
            }`}
          >
            P2
          </button>
        </div>
      )}
    </div>
  )
}

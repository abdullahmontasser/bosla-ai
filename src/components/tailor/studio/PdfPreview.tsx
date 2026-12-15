import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { FirstPage } from './FirstPage'
import { SecondPage } from './SecondPage'
export function PdfPreview(
  model: Pick<StudioDraft, 'pdf' | 'styles' | 'brief' | 'locale' | 'editor' | 'stream' | 'skills'>,
) {
  const { activePageView, canvasPageMode } = model.pdf
  return (
    <div className="py-6 flex flex-col items-center gap-6">
      {(canvasPageMode === '1-page' || activePageView !== 'page2') && (
        <FirstPage
          pdf={model.pdf}
          styles={model.styles}
          brief={model.brief}
          locale={model.locale}
          editor={model.editor}
          stream={model.stream}
          skills={model.skills}
        />
      )}
      {canvasPageMode === '2-pages' && activePageView !== 'page1' && (
        <SecondPage
          editor={model.editor}
          pdf={model.pdf}
          styles={model.styles}
          locale={model.locale}
          brief={model.brief}
        />
      )}
    </div>
  )
}

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { PriorExperience } from './PriorExperience'
import { PreviewBackground } from './PreviewBackground'
export function SecondPage(
  model: Pick<StudioDraft, 'editor' | 'pdf' | 'styles' | 'locale' | 'brief'>,
) {
  const { editableCandidateName, editableEmail } = model.editor
  const { canvasAccentColor, currentTemplateDef } = model.pdf
  const { activeFontClass, densityClass, activeBorderColor } = model.styles
  const { isArabic } = model.locale
  return (
    <div
      className={`w-full max-w-2xl bg-card rounded-md border shadow-md ${currentTemplateDef.bgClass} ${activeFontClass} ${densityClass} flex flex-col justify-between transition-all`}
      style={{ minHeight: '842px' }}
    >
      <div className="space-y-4">
        <div
          className="border-b pb-2 flex items-center justify-between"
          style={{ borderBottomColor: activeBorderColor }}
        >
          <span className="text-xs font-bold text-foreground" style={{ color: canvasAccentColor }}>
            {editableCandidateName} — {isArabic ? 'الصفحة 2' : 'Page 2'}
          </span>
          <span className="text-[10.5px] text-muted-foreground">{editableEmail}</span>
        </div>

        <PriorExperience pdf={model.pdf} brief={model.brief} locale={model.locale} />

        <PreviewBackground
          pdf={model.pdf}
          styles={model.styles}
          brief={model.brief}
          locale={model.locale}
        />
      </div>

      <div className="pt-3 border-t border-border/40 flex items-center justify-end text-[10px] text-muted-foreground font-mono">
        <span>Page 2 of 2</span>
      </div>
    </div>
  )
}

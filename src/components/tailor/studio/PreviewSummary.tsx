import { Textarea } from '@/components/ui/textarea'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function PreviewSummary(
  model: Pick<StudioDraft, 'stream' | 'skills' | 'pdf' | 'styles' | 'locale'>,
) {
  const { customSummary, setCustomSummary } = model.stream
  const { categorizedSkills } = model.skills
  const { canvasAccentColor, isCanvasEditing } = model.pdf
  const { activeBorderColor } = model.styles
  const { isArabic } = model.locale
  return (
    <>
      <div className="space-y-1">
        <h3
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: canvasAccentColor }}
        >
          {isArabic ? 'الملخص المهني' : 'Professional Summary'}
        </h3>
        {isCanvasEditing ? (
          <Textarea
            value={customSummary}
            onChange={(e) => setCustomSummary(e.target.value)}
            rows={3}
            className="text-xs leading-relaxed bg-muted/20 border-border/80"
          />
        ) : (
          <p className="leading-relaxed text-muted-foreground">{customSummary}</p>
        )}
      </div>

      {categorizedSkills.length > 0 && (
        <div className="space-y-1.5 border-t pt-2.5" style={{ borderTopColor: activeBorderColor }}>
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: canvasAccentColor }}
          >
            {isArabic ? 'المهارات التقنية المصنفة' : 'Core Technical Competencies'}
          </h3>
          <div className="space-y-1 text-[11px] leading-relaxed">
            {categorizedSkills.map((cat) => (
              <div key={cat.key} className="flex flex-wrap items-baseline gap-1.5">
                <span className="font-bold text-foreground" style={{ color: canvasAccentColor }}>
                  {isArabic ? cat.labelAr : cat.labelEn}:
                </span>
                <span className="text-muted-foreground">{cat.skills.join(' • ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

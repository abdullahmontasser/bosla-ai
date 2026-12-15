import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { PreviewIdentity } from './PreviewIdentity'
import { PreviewSummary } from './PreviewSummary'
import { PreviewExperience } from './PreviewExperience'
export function FirstPage(
  model: Pick<StudioDraft, 'pdf' | 'styles' | 'brief' | 'locale' | 'editor' | 'stream' | 'skills'>,
) {
  const { canvasAccentColor, canvasPageMode, currentTemplateDef } = model.pdf
  const { activeFontClass, densityClass, activeBorderColor } = model.styles
  const { initialProfile } = model.brief
  const { isArabic } = model.locale
  return (
    <div
      className={`w-full max-w-2xl bg-card rounded-md border shadow-md ${currentTemplateDef.bgClass} ${activeFontClass} ${densityClass} flex flex-col justify-between transition-all`}
      style={{ minHeight: '842px' }}
    >
      <div className="space-y-4">
        <PreviewIdentity editor={model.editor} pdf={model.pdf} styles={model.styles} />

        <PreviewSummary
          stream={model.stream}
          skills={model.skills}
          pdf={model.pdf}
          styles={model.styles}
          locale={model.locale}
        />

        <PreviewExperience
          stream={model.stream}
          pdf={model.pdf}
          styles={model.styles}
          brief={model.brief}
          locale={model.locale}
        />

        {canvasPageMode === '1-page' &&
          initialProfile?.educations &&
          initialProfile.educations.length > 0 && (
            <div
              className="space-y-2 border-t pt-2.5"
              style={{ borderTopColor: activeBorderColor }}
            >
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: canvasAccentColor }}
              >
                {isArabic ? 'التعليم' : 'Education'}
              </h3>
              <div className="space-y-1">
                {initialProfile.educations.map((edu, idx) => (
                  <div key={idx} className="flex justify-between text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {edu.degree} in {edu.fieldOfStudy || 'General'}
                    </span>
                    <span>{edu.schoolName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
      </div>

      <div className="pt-3 border-t border-border/40 flex items-center justify-end text-[10px] text-muted-foreground font-mono">
        <span>{canvasPageMode === '2-pages' ? 'Page 1 of 2' : 'Page 1 of 1'}</span>
      </div>
    </div>
  )
}

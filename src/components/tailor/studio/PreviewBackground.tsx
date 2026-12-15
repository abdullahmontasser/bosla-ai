import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function PreviewBackground(model: Pick<StudioDraft, 'pdf' | 'styles' | 'brief' | 'locale'>) {
  const { canvasAccentColor } = model.pdf
  const { activeBorderColor } = model.styles
  const { initialProfile } = model.brief
  const { isArabic } = model.locale
  return (
    <>
      {initialProfile?.projects && initialProfile.projects.length > 0 && (
        <div className="space-y-2 border-t pt-2.5" style={{ borderTopColor: activeBorderColor }}>
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: canvasAccentColor }}
          >
            {isArabic ? 'المشاريع الفنية البارزة' : 'Featured Technical Projects'}
          </h3>
          <div className="space-y-2">
            {initialProfile.projects.map((p, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">{p.title}</span>
                  {p.role && <span className="text-muted-foreground text-[11px]">{p.role}</span>}
                </div>
                {p.description && (
                  <p className="text-muted-foreground text-[11px] mt-0.5">{p.description}</p>
                )}
                {p.technologies && p.technologies.length > 0 && (
                  <p className="text-[10px] font-mono text-primary/80 mt-0.5">
                    {p.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {initialProfile?.educations && initialProfile.educations.length > 0 && (
        <div className="space-y-2 border-t pt-2.5" style={{ borderTopColor: activeBorderColor }}>
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: canvasAccentColor }}
          >
            {isArabic ? 'التعليم والمؤهلات' : 'Education & Credentials'}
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
    </>
  )
}

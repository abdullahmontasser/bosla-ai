import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function PriorExperience(model: Pick<StudioDraft, 'pdf' | 'brief' | 'locale'>) {
  const { canvasAccentColor } = model.pdf
  const { initialProfile } = model.brief
  const { isArabic } = model.locale
  const subsequentExperiences = initialProfile?.workExperiences?.slice(1) || []
  return (
    <>
      {subsequentExperiences.length > 0 && (
        <div className="space-y-2.5">
          <h3
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: canvasAccentColor }}
          >
            {isArabic ? 'الخبرات السابقة' : 'Prior Professional Roles'}
          </h3>
          <div className="space-y-2">
            {subsequentExperiences.map((exp, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-foreground">{exp.jobTitle}</span>
                  <span className="text-muted-foreground font-normal text-[11px]">
                    {exp.companyName}
                  </span>
                </div>
                <div className="space-y-1">
                  {exp.bullets.map((b, bIdx) => (
                    <div
                      key={bIdx}
                      className="leading-relaxed text-muted-foreground flex items-start gap-2"
                    >
                      <span
                        className="font-bold shrink-0 mt-0.5"
                        style={{ color: canvasAccentColor }}
                      >
                        •
                      </span>
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

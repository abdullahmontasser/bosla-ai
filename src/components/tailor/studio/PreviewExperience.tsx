import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { Textarea } from '@/components/ui/textarea'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function PreviewExperience(
  model: Pick<StudioDraft, 'stream' | 'pdf' | 'styles' | 'brief' | 'locale'>,
) {
  const { experienceBullets, setExperienceBullets } = model.stream
  const { canvasAccentColor, isCanvasEditing } = model.pdf
  const { activeBorderColor } = model.styles
  const { initialProfile, jobTitle, companyName } = model.brief
  const { isArabic } = model.locale
  const experiences = initialProfile?.workExperiences || []
  const firstExperience = experiences[0] || {
    companyName: companyName || 'Technology Systems Corp',
    jobTitle: jobTitle || 'Lead Software Architect',
    startDate: '2021',
    endDate: null,
    isCurrent: true,
    bullets: experienceBullets,
  }
  return (
    <div className="space-y-2.5 border-t pt-2.5" style={{ borderTopColor: activeBorderColor }}>
      <div className="flex items-center justify-between">
        <h3
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: canvasAccentColor }}
        >
          {isArabic ? 'الخبرات المهنية والإنجازات (Google XYZ)' : 'Professional Experience'}
        </h3>
        {isCanvasEditing && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() =>
              setExperienceBullets((prev) => [
                ...prev,
                'Spearheaded architecture enhancements delivering a 30% reduction in processing latency.',
              ])
            }
            className="h-6 text-[10px] px-2 gap-1 text-primary cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>{isArabic ? 'إضافة بند' : 'Add Bullet'}</span>
          </Button>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between font-semibold">
          <span className="text-foreground">{firstExperience.jobTitle}</span>
          <span className="text-muted-foreground font-normal text-[11px]">
            {firstExperience.companyName}
          </span>
        </div>
        <div className="space-y-1.5">
          {experienceBullets.map((bullet, idx) => (
            <div key={idx} className="leading-relaxed text-muted-foreground flex items-start gap-2">
              <span className="font-bold shrink-0 mt-0.5" style={{ color: canvasAccentColor }}>
                •
              </span>
              {isCanvasEditing ? (
                <div className="flex items-start gap-1.5 flex-1">
                  <Textarea
                    value={bullet}
                    onChange={(e) => {
                      const next = [...experienceBullets]
                      next[idx] = e.target.value
                      setExperienceBullets(next)
                    }}
                    rows={2}
                    className="text-xs leading-relaxed bg-muted/20 border-border/80 p-1.5 flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setExperienceBullets((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-muted-foreground hover:text-destructive cursor-pointer shrink-0 mt-1"
                    title="Delete bullet"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <span>{bullet}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

import { Briefcase } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { BulletEditor } from './BulletEditor'
import { BulletSuggestionPanel } from './BulletSuggestionPanel'
export function ResumeExperience(
  model: Pick<StudioDraft, 'stream' | 'locale' | 'editor' | 'suggestions'>,
) {
  const { experienceBullets } = model.stream
  const { isArabic } = model.locale
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-primary" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
            {isArabic
              ? 'الخبرات المهنية وصيغة Google XYZ'
              : 'Experience & Quantified Accomplishments'}
          </h4>
        </div>
        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">
          ATS Single-Column
        </span>
      </div>

      <div className="space-y-4">
        {experienceBullets.map((bullet, idx) => {
          return (
            <div key={idx} className="space-y-2">
              <BulletEditor
                stream={model.stream}
                editor={model.editor}
                locale={model.locale}
                idx={idx}
                bullet={bullet}
              />

              <BulletSuggestionPanel
                stream={model.stream}
                suggestions={model.suggestions}
                locale={model.locale}
                idx={idx}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

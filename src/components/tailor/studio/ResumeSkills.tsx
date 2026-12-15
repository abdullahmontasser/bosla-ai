import { Sparkles, Plus } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
import { SkillControls } from './SkillControls'
import { SkillCategories } from './SkillCategories'
import { SkillMatches } from './SkillMatches'
export function ResumeSkills(model: Pick<StudioDraft, 'skills' | 'locale'>) {
  const { skillGaps, isSkillsAiCategorized, handleAddSkill } = model.skills
  const { isArabic } = model.locale
  return (
    <div className="space-y-4 pt-2 border-t border-border/50">
      <SkillControls skills={model.skills} locale={model.locale} />

      {isSkillsAiCategorized ? (
        <SkillCategories skills={model.skills} locale={model.locale} />
      ) : (
        <SkillMatches skills={model.skills} locale={model.locale} />
      )}

      {skillGaps.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-border/40">
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            {isArabic
              ? 'مهارات مطلوبة بالوظيفة غير موجودة بملفك (انقر لإضافتها فوراً):'
              : 'Skill Gap Recommendations (1-click to add to profile):'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {skillGaps.map((skill) => (
              <button
                key={skill}
                type="button"
                aria-label={`Add ${skill} to profile`}
                onClick={() => handleAddSkill(skill)}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium border border-amber-500/30 bg-amber-500/5 text-amber-800 dark:text-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>{skill}</span>
                <span className="font-mono text-[9px] text-amber-600 dark:text-amber-400 ms-0.5">
                  +3%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

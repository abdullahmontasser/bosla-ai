import { Check, ShieldCheck } from 'lucide-react'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function SkillMatches(model: Pick<StudioDraft, 'skills' | 'locale'>) {
  const { matchedSkills, coreSkills, handleRemoveSkill } = model.skills
  const { isArabic } = model.locale
  return (
    <div className="space-y-3 animate-in fade-in duration-200">
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isArabic ? 'المهارات المتطابقة مع الوظيفة:' : 'Matched Job Requirements:'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {matchedSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
            >
              <Check className="h-3 w-3 stroke-[3] text-emerald-600 dark:text-emerald-400" />
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-muted-foreground hover:text-destructive ms-0.5 cursor-pointer"
                aria-label={`Remove ${skill}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {coreSkills.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-semibold text-muted-foreground">
            {isArabic ? 'مهارات إضافية من ملف المرشح:' : 'Additional Core Competencies:'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {coreSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium border border-border/70 bg-card text-foreground"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-muted-foreground hover:text-destructive ms-0.5 cursor-pointer"
                  aria-label={`Remove ${skill}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

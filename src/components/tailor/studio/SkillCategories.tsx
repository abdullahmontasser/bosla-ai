import { Sparkles, Check, Award, ShieldCheck, Code, Cloud, Database, Cpu } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function SkillCategories(model: Pick<StudioDraft, 'skills' | 'locale'>) {
  const { matchedSkills, categorizedSkills, handleRemoveSkill } = model.skills
  const { isArabic } = model.locale
  return (
    <div className="space-y-2.5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground pb-0.5">
        <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          {isArabic ? 'المهارات المتطابقة مع الوظيفة:' : 'Matched Job Requirements:'}
        </span>
        <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
          {matchedSkills.length} {isArabic ? 'متطابقة' : 'matched'}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categorizedSkills.map((cat) => (
          <div
            key={cat.key}
            className="rounded-lg border border-border/70 bg-card/60 p-3 space-y-2"
          >
            <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
              <span className="text-[11px] font-semibold text-foreground flex items-center gap-1.5">
                {cat.icon === 'code' && <Code className="h-3 w-3 text-primary" />}
                {cat.icon === 'cloud' && <Cloud className="h-3 w-3 text-sky-500" />}
                {cat.icon === 'database' && <Database className="h-3 w-3 text-amber-500" />}
                {cat.icon === 'ai' && <Sparkles className="h-3 w-3 text-purple-500" />}
                {cat.icon === 'arch' && <Cpu className="h-3 w-3 text-emerald-500" />}
                {cat.icon === 'award' && <Award className="h-3 w-3 text-primary" />}
                {isArabic ? cat.labelAr : cat.labelEn}
              </span>
              <Badge variant="secondary" className="text-[9.5px] px-1.5 py-0 h-4 font-mono">
                {cat.skills.length}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cat.skills.map((skill) => {
                const isMatched = matchedSkills.includes(skill)
                return (
                  <span
                    key={skill}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                      isMatched
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'border-border/70 bg-card text-foreground'
                    }`}
                  >
                    {isMatched && (
                      <Check className="h-2.5 w-2.5 stroke-[3] text-emerald-600 dark:text-emerald-400" />
                    )}
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-muted-foreground hover:text-destructive ms-0.5 cursor-pointer text-xs leading-none"
                      aria-label={`Remove ${skill}`}
                    >
                      ×
                    </button>
                  </span>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

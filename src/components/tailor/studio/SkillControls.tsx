import { Sparkles, Award, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function SkillControls(model: Pick<StudioDraft, 'skills' | 'locale'>) {
  const {
    candidateSkills,
    newSkillInput,
    setNewSkillInput,
    showAddSkillInput,
    setShowAddSkillInput,
    isSkillsAiCategorized,
    setIsSkillsAiCategorized,
    handleAddSkill,
  } = model.skills
  const { isArabic } = model.locale
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-primary" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
            {isArabic ? 'المهارات والكفاءات التخصصية' : 'Skills & Job Competencies'}
          </h4>
          <Badge
            variant="outline"
            className="text-[10px] font-mono text-primary border-primary/30 bg-primary/5"
          >
            {candidateSkills.length} {isArabic ? 'مهارة' : 'Skills'}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={isSkillsAiCategorized ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsSkillsAiCategorized((prev) => !prev)}
            className="h-6 text-[10px] px-2.5 cursor-pointer gap-1.5 transition-all"
          >
            <Sparkles className="h-3 w-3 animate-pulse" />
            <span>
              {isSkillsAiCategorized
                ? isArabic
                  ? 'مصنفة بالذكاء الاصطناعي ✓'
                  : 'AI Categorized ✓'
                : isArabic
                  ? 'تصنيف بالذكاء الاصطناعي'
                  : 'Categorize with AI'}
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAddSkillInput((prev) => !prev)}
            className="h-6 text-[10px] px-2 cursor-pointer gap-1"
          >
            <Plus className="h-3 w-3" />
            <span>{isArabic ? 'إضافة مهارة' : 'Add Skill'}</span>
          </Button>
        </div>
      </div>

      {showAddSkillInput && (
        <div className="flex items-center gap-2 p-2 bg-muted/20 rounded-lg border border-border/60">
          <Input
            value={newSkillInput}
            onChange={(e) => setNewSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddSkill(newSkillInput)
              }
            }}
            placeholder={isArabic ? 'أدخل اسم المهارة...' : 'e.g. Docker, GraphQL, Kubernetes...'}
            className="h-7 text-xs flex-1"
            autoFocus
          />
          <Button
            type="button"
            size="sm"
            onClick={() => handleAddSkill(newSkillInput)}
            className="h-7 text-xs px-3"
          >
            {isArabic ? 'إضافة' : 'Add'}
          </Button>
        </div>
      )}
    </>
  )
}

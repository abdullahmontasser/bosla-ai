import { Sparkles, Award, FileCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function AtsContentChecks(model: Pick<StudioDraft, 'stream' | 'skills' | 'ats' | 'locale'>) {
  const { experienceBullets } = model.stream
  const { allJobKeywords, matchedSkills, skillGaps } = model.skills
  const { unquantifiedBullets } = model.ats
  const { isArabic } = model.locale
  return (
    <>
      <div className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <FileCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>{isArabic ? 'هيكل عمود واحد قياسي' : 'Single-Column Flow'}</span>
          </div>
          <Badge
            variant="outline"
            className="text-[9.5px] text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10 font-mono"
          >
            100% PASS
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {isArabic
            ? 'تصميم خطي خالٍ من الجداول المتداخلة ومربعات النصوص التي تعطل قارئات ATS.'
            : 'Clean linear layout without multi-column tables or text boxes that confuse parsers.'}
        </p>
      </div>

      <div className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Award className="h-3.5 w-3.5 text-primary" />
            <span>{isArabic ? 'مطابقة الكلمات المفتاحية' : 'Keyword Alignment'}</span>
          </div>
          <Badge
            variant="outline"
            className={`text-[9.5px] font-mono ${
              skillGaps.length === 0
                ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                : 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10'
            }`}
          >
            {matchedSkills.length}/{Math.max(1, allJobKeywords.length)} Matched
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {isArabic
            ? `تم دمج ${matchedSkills.length} مهارة من متطلبات الوظيفة داخل السيرة.`
            : `Integrated ${matchedSkills.length} hard competencies directly from the target job posting.`}
        </p>
      </div>

      <div className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>{isArabic ? 'معيار Google XYZ القياسي' : 'Google XYZ Metrics'}</span>
          </div>
          {(() => {
            const unquantified = unquantifiedBullets.length
            const isFull = unquantified === 0
            return (
              <Badge
                variant="outline"
                className={`text-[9.5px] font-mono ${
                  isFull
                    ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                    : 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10'
                }`}
              >
                {experienceBullets.length - unquantified}/{experienceBullets.length} Quantified
              </Badge>
            )
          })()}
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {isArabic
            ? 'صيغة الإنجاز المقاس: أنجزت [X] بمقياس [Y] عن طريق فعل [Z].'
            : 'Formulated as: Accomplished [X] measured by [Y] by doing [Z].'}
        </p>
      </div>
    </>
  )
}

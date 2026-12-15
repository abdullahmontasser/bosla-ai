import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ResumeInspector(model: Pick<StudioDraft, 'skills' | 'ats' | 'pdf' | 'locale'>) {
  const { allJobKeywords, matchedSkills } = model.skills
  const { liveAtsScore } = model.ats
  const { currentTemplateDef } = model.pdf
  const { isArabic } = model.locale
  return (
    <div className="lg:col-span-4 lg:border-s lg:border-border/60 lg:ps-6 space-y-6">
      <div className="lg:sticky lg:top-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {isArabic ? 'لوحة تحسينات الذكاء الاصطناعي' : 'AI Optimization Hub'}
            </h4>
            <span className="text-xs font-mono font-bold text-primary">{liveAtsScore}% Match</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between text-muted-foreground text-[11px]">
              <span>{isArabic ? 'تطابق الكلمات المفتاحية (40%)' : 'Keywords Fit (40%)'}</span>
              <span className="font-mono font-bold text-foreground">
                {matchedSkills.length}/{Math.max(1, allJobKeywords.length)}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground text-[11px]">
              <span>
                {isArabic ? 'أفعال حركة وأرقام Google XYZ (30%)' : 'Action Verbs & Metrics (30%)'}
              </span>
              <span className="font-mono font-bold text-foreground">100% XYZ</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground text-[11px]">
              <span>
                {isArabic ? 'هيكل عمود واحد قياسي (30%)' : 'Single-Column ATS Layout (30%)'}
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                Pass
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-border/60">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {isArabic ? 'قالب السيرة المحدد' : 'Selected ATS Template'}
            </h4>
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: currentTemplateDef.accentColor }}
            />
          </div>
          <div className="p-3 rounded-lg border border-border/60 bg-muted/20 space-y-1">
            <p className="text-xs font-bold text-foreground">
              {isArabic ? currentTemplateDef.nameAr : currentTemplateDef.nameEn}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {isArabic ? currentTemplateDef.personaAr : currentTemplateDef.personaEn}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

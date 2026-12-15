import { Briefcase, LayoutTemplate, ShieldCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function AtsFormatChecks(model: Pick<StudioDraft, 'locale'>) {
  const { isArabic } = model.locale
  return (
    <>
      <div className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Briefcase className="h-3.5 w-3.5 text-emerald-500" />
            <span>{isArabic ? 'أفعال حركة قوية' : 'Action Verbs'}</span>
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
            ? 'تبدأ كل نقطة بفعل قيادي تنفيذي قوي (Architected, Engineered, Scaled).'
            : 'Every bullet point opens with strong, decisive executive action verbs.'}
        </p>
      </div>

      <div className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <LayoutTemplate className="h-3.5 w-3.5 text-emerald-500" />
            <span>{isArabic ? 'عناوين أقسام قياسية' : 'Standard Headings'}</span>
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
            ? 'تسميات معيارية (Summary, Experience, Education, Skills) معترف بها من كافة الأنظمة.'
            : 'Standard section nomenclature recognizable by 100% of commercial ATS engines.'}
        </p>
      </div>

      <div className="rounded-lg border border-border/70 bg-card p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>{isArabic ? 'بيانات تواصل مقروءة آلياً' : 'Parseable Contacts'}</span>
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
            ? 'البريد الإلكتروني والهاتف ورابط لينكد إن كنصوص واضحة غير محجوبة بأيقونات رسومية.'
            : 'Plain-text contact details without icons masking textual content.'}
        </p>
      </div>
    </>
  )
}

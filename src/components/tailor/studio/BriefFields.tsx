import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function BriefFields(model: Pick<StudioDraft, 'brief' | 'locale'>) {
  const {
    jobTitle,
    companyName,
    rawJobDescription,
    customInstructions,
    onJobTitleChange,
    onCompanyNameChange,
    onRawJobDescriptionChange,
    onCustomInstructionsChange,
  } = model.brief
  const { isArabic } = model.locale
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="wizard-job-title" className="text-xs font-medium text-foreground">
            {isArabic ? 'المسمى الوظيفي المستهدف' : 'Target Job Title'}
          </label>
          <Input
            id="wizard-job-title"
            value={jobTitle}
            onChange={(e) => onJobTitleChange(e.target.value)}
            placeholder={
              isArabic
                ? 'مثال: مهندس برمجيات أول'
                : 'e.g. Senior Full Stack Engineer (or select from history →)'
            }
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="wizard-company-name" className="text-xs font-medium text-foreground">
            {isArabic ? 'اسم الشركة أو المنظمة' : 'Target Company Name'}
          </label>
          <Input
            id="wizard-company-name"
            value={companyName}
            onChange={(e) => onCompanyNameChange(e.target.value)}
            placeholder={
              isArabic ? 'مثال: شركة التقنية الحديثة' : 'e.g. Anthropic, Google, Acme Corp'
            }
            className="h-9 text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="wizard-job-desc" className="text-xs font-medium text-foreground">
            {isArabic ? 'الوصف الوظيفي ومتطلبات الدور' : 'Full Job Description & Requirements'}
          </label>
          <span
            className="text-[10px] text-muted-foreground font-mono"
            aria-live="polite"
            aria-atomic="true"
          >
            {rawJobDescription.trim().length} chars{' '}
            {rawJobDescription.trim().length >= 50 ? '✓' : '(min 50)'}
          </span>
        </div>
        <Textarea
          id="wizard-job-desc"
          rows={14}
          value={rawJobDescription}
          onChange={(e) => onRawJobDescriptionChange(e.target.value)}
          placeholder={
            isArabic
              ? 'الصق هنا متطلبات والوصف الكامل للوظيفة المستهدفة بالتفصيل، أو انقر على أي وظيفة سابقة في القائمة المجاورة لتحميلها فوراً...'
              : 'Paste full job posting requirements, expectations, and qualifications here, or click any past role on the right to load it...'
          }
          className="text-xs font-mono leading-relaxed min-h-[340px] sm:min-h-[400px] w-full resize-y"
        />
      </div>

      <div className="space-y-1.5 pt-2 border-t border-border/50">
        <label
          htmlFor="wizard-custom-instructions"
          className="text-xs font-semibold text-foreground"
        >
          {isArabic
            ? 'توجيهات وملاحظات للذكاء الاصطناعي (اختياري)'
            : 'Candidate Guidance & AI Focus Directives (Optional)'}
        </label>
        <Input
          id="wizard-custom-instructions"
          value={customInstructions}
          onChange={(e) => onCustomInstructionsChange(e.target.value)}
          placeholder={
            isArabic
              ? 'مثال: ركز على قيادة الفرق الهندسية وتصميم الأنظمة الموزعة، وقلل من ذكر المهام البسيطة'
              : 'e.g. Emphasize distributed architecture and team mentorship; tone down junior frontend tasks'
          }
          className="h-9 text-xs"
        />
      </div>
    </>
  )
}

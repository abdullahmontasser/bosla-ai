import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import type { ResumeImport } from '@/hooks/profile/use-resume-import'
import { WIZARD_STEPS } from './steps'

export function ImportHeader({ flow }: { flow: ResumeImport }) {
  const { isAr, isTargetAr, step, setStep, busy } = flow
  const reviewing = flow.draft && !flow.success
  return (
    <DialogHeader className="shrink-0 border-b border-border-hairline p-4">
      <DialogTitle className="pe-8 leading-relaxed rtl:tracking-normal">
        {isAr
          ? 'استيراد ومراجعة السيرة الذاتية بالذكاء الاصطناعي'
          : 'Import & Review Resume with AI'}
      </DialogTitle>
      <div className="flex items-center justify-between">
        <DialogDescription>
          {isAr
            ? isTargetAr
              ? 'السيرة المستهدفة: العربية'
              : 'السيرة المستهدفة: الإنجليزية'
            : isTargetAr
              ? 'Target: Arabic Resume'
              : 'Target: English Resume'}
        </DialogDescription>
        {reviewing && (
          <Button size="sm" variant="ghost" disabled={busy} onClick={flow.reset}>
            <RotateCcw className="size-4" />
            {isAr ? 'ملف آخر' : 'Change file'}
          </Button>
        )}
      </div>
      {reviewing && (
        <nav
          aria-label={isAr ? 'خطوات مراجعة البيانات' : 'Review steps'}
          className="flex gap-1 overflow-x-auto p-1"
        >
          {WIZARD_STEPS.map(({ key, labelEn, labelAr, icon: Icon }, i) => (
            <Button
              key={key}
              size="sm"
              variant={step === i ? 'default' : 'ghost'}
              aria-current={step === i ? 'step' : undefined}
              disabled={busy}
              onClick={() => setStep(i)}
            >
              <Icon className="hidden size-4 sm:block" />
              {isAr ? labelAr : labelEn}
            </Button>
          ))}
        </nav>
      )}
    </DialogHeader>
  )
}

export function ImportFooter({ flow }: { flow: ResumeImport }) {
  const { isAr, isTargetAr, step, setStep, busy, commit } = flow
  const next = WIZARD_STEPS[step + 1]
  const finish = isTargetAr
    ? isAr
      ? 'اعتماد ومزامنة السيرة العربية'
      : 'Sync to Arabic Resume'
    : isAr
      ? 'اعتماد ومزامنة الملف المهني'
      : 'Finish & Sync to Profile'
  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border-hairline p-4">
      {step > 0 && (
        <Button
          className="me-auto"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => setStep(step - 1)}
        >
          <ChevronLeft className="size-4 rtl:rotate-180" />
          {isAr ? 'السابق' : 'Back'}
        </Button>
      )}
      <Button size="sm" variant={next ? 'ghost' : 'default'} disabled={busy} onClick={commit}>
        {flow.pending === 'commit'
          ? isAr
            ? 'جارٍ الحفظ...'
            : 'Saving...'
          : next
            ? isAr
              ? 'تطبيق الكل فوراً'
              : 'Apply All Now'
            : finish}
      </Button>
      {next && (
        <Button size="sm" disabled={busy} onClick={() => setStep(step + 1)}>
          {isAr ? 'التالي: ' + next.labelAr : 'Next: ' + next.labelEn}
          <ChevronRight className="size-4 rtl:rotate-180" />
        </Button>
      )}
    </footer>
  )
}

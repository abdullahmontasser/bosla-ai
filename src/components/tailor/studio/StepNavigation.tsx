import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function StepNavigation(model: Pick<StudioDraft, 'navigation'>) {
  const { currentStep, steps, goToStep } = model.navigation
  return (
    <nav aria-label="Tailoring Studio Steps">
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
        {steps.map((step, idx) => {
          const isCurrent = currentStep === step.id
          const isPast = steps.findIndex((s) => s.id === currentStep) > idx
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                if (!step.disabled) goToStep(step.id)
              }}
              disabled={step.disabled}
              className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-foreground text-background font-semibold shadow-xs'
                  : isPast
                    ? 'bg-muted/50 text-foreground hover:bg-muted'
                    : step.disabled
                      ? 'text-muted-foreground/35 cursor-not-allowed'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${
                  isCurrent
                    ? 'bg-background text-foreground'
                    : isPast
                      ? 'bg-primary/20 text-primary'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {isPast ? '✓' : step.num}
              </span>
              <span className="whitespace-nowrap">{step.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

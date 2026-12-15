import { Projects } from './ReviewProjects'
import { Button } from '@/components/ui/button'
import type { ResumeImport } from '@/hooks/profile/use-resume-import'
import type { ParsedResumePayload } from '@/lib/validations/parsed-resume'
import { WIZARD_STEPS } from './steps'
import { Identity, Education } from './ReviewFields'
import { Experience } from './ReviewExperience'
import { Skills } from './ReviewSkills'

export function ResumeReview({ flow, data }: { flow: ResumeImport; data: ParsedResumePayload }) {
  const { step, isAr, mergeConfig, setMergeConfig, update } = flow
  const current = WIZARD_STEPS[step]
  const key = current.key
  const labels = isAr
    ? { replace: 'استبدال', append: 'إضافة', skip: 'تخطي' }
    : { replace: 'Replace', append: 'Append', skip: 'Skip' }
  const props = { data, update, isAr }
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
        <h3 className="text-xs font-bold text-primary">
          {isAr ? current.kickerAr : current.kickerEn}
        </h3>
        <div role="group" aria-label={isAr ? 'الدمج' : 'Merge'} className="flex gap-1">
          {(['replace', 'append', 'skip'] as const).map((action) => {
            if (key === 'personalInfo' && action === 'append') return null
            const selected = mergeConfig[key] === action
            return (
              <Button
                key={action}
                size="sm"
                variant={selected ? 'default' : 'ghost'}
                aria-pressed={selected}
                onClick={() => setMergeConfig({ ...mergeConfig, [key]: action })}
              >
                {labels[action]}
              </Button>
            )
          })}
        </div>
      </div>
      {key === 'personalInfo' && <Identity {...props} />}
      {key === 'experiences' && <Experience {...props} />}
      {key === 'educations' && <Education {...props} />}
      {key === 'skills' && <Skills flow={flow} />}
      {key === 'projects' && <Projects {...props} />}
    </>
  )
}

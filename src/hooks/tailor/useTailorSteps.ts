import * as React from 'react'

import type { WizardStep, ResumeViewMode, AdaptiveStudioWizardProps as Props } from './types'

export function useTailorSteps({ status, tailoredResumeId, lang }: Props) {
  const isArabic = lang === 'ar'
  const [currentStep, setCurrentStep] = React.useState<WizardStep>(() => {
    if (status === 'GENERATING') return 'calibrating'
    if (status === 'COMPLETED') return 'resume'
    return 'intake'
  })
  const [run, setRun] = React.useState(0)
  const [resumeViewMode, setResumeViewMode] = React.useState<ResumeViewMode>('document')
  // Synchronize wizard step with generation status changes
  React.useEffect(() => {
    if (status === 'GENERATING') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentStep('calibrating')
      setResumeViewMode('document')
      setRun((n) => n + 1)
    } else if (status === 'COMPLETED') {
      setCurrentStep((prev) => (prev === 'calibrating' || prev === 'intake' ? 'resume' : prev))
    }
  }, [status])
  React.useEffect(() => {
    const handleReset = () => {
      setCurrentStep('intake')
    }

    window.addEventListener('reset-tailor-form', handleReset)
    return () => window.removeEventListener('reset-tailor-form', handleReset)
  }, [])
  const [slideDirection, setSlideDirection] = React.useState<'forward' | 'backward'>('forward')

  // 6-step progress items
  const steps: Array<{
    id: WizardStep
    num: number
    label: string
    disabled?: boolean
  }> = [
    {
      id: 'intake',
      num: 1,
      label: isArabic ? 'بيانات الوظيفة' : 'Job Brief',
    },
    {
      id: 'calibrating',
      num: 2,
      label: isArabic ? 'المعايرة والذكاء' : 'AI Calibration',
      disabled: status === 'IDLE',
    },
    {
      id: 'resume',
      num: 3,
      label: isArabic ? 'السيرة المخصصة' : 'Living Resume',
      disabled: status !== 'COMPLETED',
    },
    {
      id: 'ats',
      num: 4,
      label: isArabic ? 'تدقيق الكلمات (ATS)' : 'ATS Audit',
      disabled: status !== 'COMPLETED' || !tailoredResumeId,
    },
    {
      id: 'outreach',
      num: 5,
      label: isArabic ? 'رسائل التوظيف' : 'Outreach',
      disabled: status !== 'COMPLETED' || !tailoredResumeId,
    },
    {
      id: 'export',
      num: 6,
      label: isArabic ? 'القوالب والتصدير' : 'Templates & PDF',
      disabled: status !== 'COMPLETED',
    },
  ]

  const currentStepIdx = Math.max(
    0,
    steps.findIndex((s) => s.id === currentStep),
  )

  const goToStep = (targetStep: WizardStep) => {
    const currentIdx = steps.findIndex((s) => s.id === currentStep)
    const targetIdx = steps.findIndex((s) => s.id === targetStep)
    setSlideDirection(targetIdx >= currentIdx ? 'forward' : 'backward')
    setCurrentStep(targetStep)
  }

  // Handler for transitions from AI Calibration
  const handleInspectLivingResume = () => {
    goToStep(status === 'FAILED' ? 'intake' : 'resume')
  }

  const animationClass = isArabic
    ? slideDirection === 'forward'
      ? 'animate-in fade-in slide-in-from-left-8 duration-300 ease-out'
      : 'animate-in fade-in slide-in-from-right-8 duration-300 ease-out'
    : slideDirection === 'forward'
      ? 'animate-in fade-in slide-in-from-right-8 duration-300 ease-out'
      : 'animate-in fade-in slide-in-from-left-8 duration-300 ease-out'

  return {
    run,
    currentStep,
    steps,
    currentStepIdx,
    goToStep,
    animationClass,
    handleInspectLivingResume,
    resumeViewMode,
    setResumeViewMode,
  }
}

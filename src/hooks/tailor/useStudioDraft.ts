import type { TailorDictionary } from '@/lib/i18n/types'
import type { AdaptiveStudioWizardProps as Props } from './types'

import type { useTailorSteps } from './useTailorSteps'
import type { useTailorHistory } from './useTailorHistory'
import { useTailorStream } from './useTailorStream'
import { useTailorEditor } from './useTailorEditor'
import { useFixFeedback } from './useFixFeedback'
import { useTailorSkills } from './useTailorSkills'
import { useTailorAts } from './useTailorAts'
import { useBulletSuggestions } from './useBulletSuggestions'
import { useTailorOutreach } from './useTailorOutreach'
import { useTailorPdfConfig } from './useTailorPdfConfig'
import { previewStyles } from './previewStyles'

export function useStudioDraft(
  props: Props,
  navigation: ReturnType<typeof useTailorSteps>,
  history: ReturnType<typeof useTailorHistory>,
) {
  const stream = useTailorStream(props)
  const editor = useTailorEditor(props)
  const feedback = useFixFeedback()
  const skills = useTailorSkills(props, feedback)
  const ats = useTailorAts(props, editor, stream, skills, feedback)
  const suggestions = useBulletSuggestions(props, stream, skills, feedback)
  const outreach = useTailorOutreach(props, skills, stream)
  const pdf = useTailorPdfConfig(props, editor, stream, skills)
  const styles = previewStyles(pdf)

  return {
    brief: props,
    navigation,
    history,
    locale: {
      isArabic: props.lang === 'ar',
      t: (props.dict?.tailor || {}) as Partial<TailorDictionary>,
    },
    stream,
    editor,
    feedback,
    skills,
    ats,
    suggestions,
    outreach,
    pdf,
    styles,
  }
}
export type StudioDraft = ReturnType<typeof useStudioDraft>

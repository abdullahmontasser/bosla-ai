'use client'
import type { AdaptiveStudioWizardProps } from '@/hooks/tailor/types'
import { useTailorHistory } from '@/hooks/tailor/useTailorHistory'
import { useTailorSteps } from '@/hooks/tailor/useTailorSteps'
import { useStudioDraft } from '@/hooks/tailor/useStudioDraft'
import { StudioView } from './studio/StudioView'
export type { AdaptiveStudioWizardProps, WizardStep, ResumeViewMode } from '@/hooks/tailor/types'
export {
  generateContextualBulletSuggestion,
  type BulletSuggestion,
} from '@/hooks/tailor/suggestions'
export { EXECUTIVE_COLOR_PALETTE, type ColorSwatchOption } from '@/hooks/tailor/palette'

export function AdaptiveStudioWizard(props: AdaptiveStudioWizardProps) {
  const navigation = useTailorSteps(props)
  const history = useTailorHistory(props, navigation.goToStep)
  return (
    <StudioSession
      key={[
        props.initialProfile?.id,
        props.language,
        props.tailoredResumeId,
        history.selection,
        navigation.run,
      ].join(':')}
      brief={props}
      navigation={navigation}
      history={history}
    />
  )
}
function StudioSession({
  brief,
  navigation,
  history,
}: {
  brief: AdaptiveStudioWizardProps
  navigation: ReturnType<typeof useTailorSteps>
  history: ReturnType<typeof useTailorHistory>
}) {
  const draft = useStudioDraft(brief, navigation, history)
  return <StudioView {...draft} />
}

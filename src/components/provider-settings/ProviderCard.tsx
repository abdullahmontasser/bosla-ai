'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ProviderCardActions, ProviderCardHeading } from './ProviderCardChrome'
import { ProviderCardFields } from './ProviderCardFields'
import { ProviderCardFeedback } from './ProviderCardFeedback'
import { useProviderCard, type ProviderCardProps } from './useProviderCard'

export type { ProviderCardProps } from './useProviderCard'

export function ProviderCard(props: ProviderCardProps) {
  const state = useProviderCard(props)
  const { dictionary } = props
  const { provider, isConfigured, isActive } = state
  return (
    <Card
      className={`relative transition-all border ${
        isActive
          ? 'border-primary shadow-sm bg-card'
          : isConfigured
            ? 'border-border bg-card'
            : 'border-border/60 bg-card/60'
      }`}
      data-testid={`provider-card-${provider.toLowerCase()}`}
    >
      <ProviderCardHeading state={state} dictionary={dictionary} />
      <CardContent className="space-y-4 pt-1">
        <ProviderCardFeedback state={state} dictionary={dictionary} />
        <ProviderCardFields state={state} dictionary={dictionary} />
      </CardContent>
      <ProviderCardActions state={state} dictionary={dictionary} />
    </Card>
  )
}

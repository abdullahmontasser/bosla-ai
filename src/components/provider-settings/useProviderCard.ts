import * as React from 'react'
import {
  deleteProviderSetting,
  saveProviderSetting,
  setActiveProvider,
  validateAndFetchModels,
  type ProviderCardState,
} from '@/app/actions/provider-settings'
import type { Dictionary } from '@/lib/i18n/types'
import { PROVIDER_FALLBACK_MODELS } from '@/lib/ai/provider-models'

export interface ProviderCardProps {
  initialState: ProviderCardState
  dictionary: Dictionary['providerSettings']
  onUpdated?: () => void
}

export function useProviderCard({ initialState, dictionary, onUpdated }: ProviderCardProps) {
  const provider = initialState.provider
  const isOllama = provider === 'OLLAMA'

  const [hasRecord, setHasRecord] = React.useState(
    Boolean(initialState.defaultModel || initialState.isConfigured),
  )
  const [isConfigured, setIsConfigured] = React.useState(initialState.isConfigured)
  const [isActive, setIsActive] = React.useState(initialState.isActive)
  const [isCorrupted, setIsCorrupted] = React.useState(Boolean(initialState.isCorrupted))
  const [maskedKey, setMaskedKey] = React.useState(initialState.maskedKey)

  const [apiKey, setApiKey] = React.useState('')
  const endpointUrl = initialState.endpointUrl ?? undefined
  const ollamaDisabled = isOllama && !endpointUrl
  const ollamaReconfigure = initialState.ollamaState === 'reconfigure' && !isConfigured
  const [selectedModel, setSelectedModel] = React.useState(
    initialState.defaultModel || PROVIDER_FALLBACK_MODELS[provider][0],
  )
  const [availableModels, setAvailableModels] = React.useState<string[]>(() => {
    if (initialState.defaultModel) {
      const set = new Set([initialState.defaultModel, ...PROVIDER_FALLBACK_MODELS[provider]])
      return Array.from(set)
    }
    return PROVIDER_FALLBACK_MODELS[provider]
  })

  const [isValidating, setIsValidating] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [isActivating, setIsActivating] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null)
  const [showFallbackBanner, setShowFallbackBanner] = React.useState(false)

  // Clear messages after 5 seconds
  React.useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  async function handleValidateAndFetch() {
    setIsValidating(true)
    setErrorMessage(null)
    setSuccessMessage(null)
    setShowFallbackBanner(false)

    try {
      const result = await validateAndFetchModels(
        provider,
        apiKey || undefined,
        isOllama ? endpointUrl : undefined,
      )

      if ('error' in result && result.error) {
        setErrorMessage(result.error)
        setShowFallbackBanner(true)
      } else if ('models' in result && result.models.length > 0) {
        setAvailableModels(result.models)
        setSelectedModel(result.models[0])
        setSuccessMessage('Models loaded successfully')
      }
    } catch {
      setErrorMessage('Failed to connect to provider')
      setShowFallbackBanner(true)
    } finally {
      setIsValidating(false)
    }
  }

  function handleUseFallbackModels() {
    const fallbacks = PROVIDER_FALLBACK_MODELS[provider]
    setAvailableModels(fallbacks)
    setSelectedModel(fallbacks[0])
    setShowFallbackBanner(false)
    setErrorMessage(null)
  }

  async function handleSave() {
    setIsSaving(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const result = await saveProviderSetting(
        provider,
        apiKey || undefined,
        selectedModel,
        isOllama ? endpointUrl : undefined,
      )

      if ('error' in result && result.error) {
        setErrorMessage(result.error)
      } else {
        setHasRecord(true)
        setIsConfigured(true)
        setIsCorrupted(false)
        if (apiKey) {
          const visible = apiKey.trim().slice(-4)
          setMaskedKey(`••••••••${visible}`)
        }
        setApiKey('')
        setSuccessMessage(dictionary.savedSuccess)
        onUpdated?.()
      }
    } catch {
      setErrorMessage('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSetActive() {
    setIsActivating(true)
    setErrorMessage(null)

    try {
      const result = await setActiveProvider(provider, selectedModel)
      if ('error' in result && result.error) {
        setErrorMessage(result.error)
      } else {
        setIsActive(true)
        setSuccessMessage(dictionary.activatedSuccess)
        onUpdated?.()
      }
    } catch {
      setErrorMessage('Failed to activate provider')
    } finally {
      setIsActivating(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm(dictionary.deleteConfirm)) {
      return
    }

    setIsDeleting(true)
    setErrorMessage(null)

    try {
      const result = await deleteProviderSetting(provider)
      if ('error' in result && result.error) {
        setErrorMessage(result.error)
      } else {
        setHasRecord(false)
        setIsConfigured(false)
        setIsActive(false)
        setIsCorrupted(false)
        setMaskedKey(null)
        setApiKey('')
        setSuccessMessage(dictionary.deleteSuccess)
        onUpdated?.()
      }
    } catch {
      setErrorMessage('Failed to delete provider setting')
    } finally {
      setIsDeleting(false)
    }
  }

  return {
    provider,
    isOllama,
    isConfigured,
    isActive,
    isCorrupted,
    maskedKey,
    apiKey,
    setApiKey,
    endpointUrl,
    ollamaDisabled,
    ollamaReconfigure,
    selectedModel,
    setSelectedModel,
    availableModels,
    isValidating,
    isSaving,
    isActivating,
    isDeleting,
    errorMessage,
    successMessage,
    showFallbackBanner,
    handleValidateAndFetch,
    handleSave,
    handleSetActive,
    handleDelete,
    handleUseFallbackModels,
    hasRecord,
  }
}

export type ProviderCardViewProps = {
  state: ReturnType<typeof useProviderCard>
  dictionary: ProviderCardProps['dictionary']
}

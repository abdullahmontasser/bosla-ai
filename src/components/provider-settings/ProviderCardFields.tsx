import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RefreshCw } from 'lucide-react'
import type { ProviderCardViewProps } from './useProviderCard'

export function ProviderCardFields({ state, dictionary }: ProviderCardViewProps) {
  const {
    isOllama,
    endpointUrl,
    ollamaDisabled,
    ollamaReconfigure,
    provider,
    apiKey,
    setApiKey,
    maskedKey,
    isValidating,
    isConfigured,
    handleValidateAndFetch,
    selectedModel,
    setSelectedModel,
    availableModels,
  } = state
  return (
    <>
      {/* Input fields */}
      {isOllama ? (
        <div className="space-y-1.5">
          {endpointUrl && (
            <dl className="space-y-1">
              <dt className="text-xs font-medium text-foreground">{dictionary.endpointUrl}</dt>
              <dd dir="ltr" className="break-all text-start font-mono text-sm">
                {endpointUrl}
              </dd>
            </dl>
          )}
          {(ollamaDisabled || ollamaReconfigure) && (
            <p role="status" className="text-sm text-muted-foreground">
              {ollamaDisabled ? dictionary.ollamaDisabled : dictionary.ollamaReconfigure}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <label
            htmlFor={`apikey-${provider}`}
            className="text-xs font-medium text-foreground block text-start"
          >
            {dictionary.apiKey}
          </label>
          <Input
            id={`apikey-${provider}`}
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={
              maskedKey ? `${maskedKey} (leave empty to keep)` : dictionary.apiKeyPlaceholder
            }
            className="text-sm font-mono"
            autoComplete="off"
          />
        </div>
      )}

      {/* Validate and fetch button */}
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleValidateAndFetch}
          disabled={isValidating || ollamaDisabled || (!isOllama && !apiKey && !isConfigured)}
          className="text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 me-1.5 ${isValidating ? 'animate-spin' : ''}`} />
          {isValidating ? dictionary.validating : dictionary.validateAndFetch}
        </Button>
      </div>

      {/* Model selector */}
      <div className="space-y-1.5">
        <label
          htmlFor={`model-${provider}`}
          className="text-xs font-medium text-foreground block text-start"
        >
          {dictionary.selectModel}
        </label>
        <select
          id={`model-${provider}`}
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="w-full h-9 px-3 rounded-[8px] border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {availableModels.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}

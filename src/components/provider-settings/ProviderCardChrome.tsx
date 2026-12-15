import type { AiProvider } from '@prisma/client'
import { CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Power, Server, Cpu } from 'lucide-react'
import type { ProviderCardViewProps } from './useProviderCard'

const PROVIDER_NAMES: Record<AiProvider, string> = {
  OPENAI: 'OpenAI',
  ANTHROPIC: 'Anthropic',
  GEMINI: 'Google Gemini',
  GROQ: 'Groq',
  OLLAMA: 'Ollama',
}
export function ProviderCardHeading({ state, dictionary }: ProviderCardViewProps) {
  const { provider, isOllama, isActive, isConfigured, maskedKey } = state
  return (
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isOllama ? (
            <Server className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          ) : (
            <Cpu className="h-5 w-5 text-primary" aria-hidden="true" />
          )}
          <CardTitle className="text-lg font-bold">{PROVIDER_NAMES[provider]}</CardTitle>
        </div>

        <div className="flex items-center gap-2">
          {isActive && (
            <Badge variant="default" className="text-xs">
              {dictionary.active}
            </Badge>
          )}
          {!isActive && isConfigured && (
            <Badge variant="secondary" className="text-xs">
              {dictionary.configured}
            </Badge>
          )}
          {!isConfigured && (
            <Badge variant="outline" className="text-xs text-muted-foreground">
              {dictionary.unconfigured}
            </Badge>
          )}
        </div>
      </div>

      {isOllama ? (
        <CardDescription className="text-xs">{dictionary.ollamaNote}</CardDescription>
      ) : (
        maskedKey && (
          <CardDescription className="text-xs font-mono text-muted-foreground">
            {maskedKey}
          </CardDescription>
        )
      )}
    </CardHeader>
  )
}
export function ProviderCardActions({ state, dictionary }: ProviderCardViewProps) {
  const {
    isConfigured,
    isActive,
    hasRecord,
    handleSetActive,
    isActivating,
    handleDelete,
    isDeleting,
    handleSave,
    isSaving,
    ollamaDisabled,
    isOllama,
    apiKey,
  } = state
  return (
    <CardFooter className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/40">
      <div className="flex items-center gap-2">
        {isConfigured && !isActive && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSetActive}
            disabled={isActivating}
            className="text-xs"
          >
            <Power className="h-3.5 w-3.5 me-1" />
            {isActivating ? dictionary.settingActive : dictionary.setActive}
          </Button>
        )}

        {hasRecord && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-xs text-destructive hover:bg-destructive/10"
            aria-label={dictionary.delete}
          >
            <Trash2 className="h-3.5 w-3.5 me-1" />
            {dictionary.delete}
          </Button>
        )}
      </div>

      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={handleSave}
        disabled={isSaving || ollamaDisabled || (!isOllama && !apiKey && !isConfigured)}
        className="text-xs"
      >
        {isSaving ? dictionary.saving : dictionary.saveSettings}
      </Button>
    </CardFooter>
  )
}

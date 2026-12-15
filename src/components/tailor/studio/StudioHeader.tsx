import { CandidateBadge } from '@/components/tailor/CandidateBadge'

import { ProviderSwitcher } from '@/components/provider-settings/ProviderSwitcher'

import type { StudioContainerProps } from '@/hooks/tailor/containerTypes'
import type { useStudioTransport } from '@/hooks/tailor/useStudioTransport'
export function StudioHeader({
  props,
  transport,
}: {
  props: StudioContainerProps
  transport: ReturnType<typeof useStudioTransport>
}) {
  const {
    lang,
    dict,
    initialProfile,
    initialDefaultModel,
    configuredProviders = [],
    onResumeLanguageChange,
  } = props
  const { hasProfile, activeProvider, setActiveProvider, isArabic, language } = transport
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/40">
      <div className="flex items-center gap-3 min-w-0">
        <div className="space-y-0.5 min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground font-serif truncate">
            {isArabic ? 'استوديو تخصيص السيرة الذاتية' : 'Resume Tailoring Studio'}
          </h1>
          {hasProfile && (
            <CandidateBadge
              headline={initialProfile?.headline}
              candidateName={initialProfile?.candidateName}
              emailVerified={initialProfile?.emailVerified}
              lang={lang}
              dict={dict}
            />
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
        {/* Resume Language Switcher */}
        <div
          role="group"
          aria-label={isArabic ? 'لغة السيرة الذاتية' : 'Resume Language'}
          data-testid="resume-language-switch"
          className="flex items-center rounded-lg border border-border/70 p-0.5 bg-muted/20 text-xs"
        >
          <button
            type="button"
            onClick={() => onResumeLanguageChange?.('EN')}
            className={`px-2.5 py-1 rounded-[6px] font-medium transition-all cursor-pointer ${
              language === 'EN'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            English CV
          </button>
          <button
            type="button"
            onClick={() => onResumeLanguageChange?.('AR')}
            className={`px-2.5 py-1 rounded-[6px] font-medium transition-all cursor-pointer ${
              language === 'AR'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            سيرة عربية
          </button>
        </div>

        {/* BYOK AI Model & Provider Switcher */}
        <ProviderSwitcher
          initialActiveProvider={activeProvider}
          initialDefaultModel={initialDefaultModel}
          configuredProviders={configuredProviders}
          onProviderChange={(p) => setActiveProvider(p)}
          lang={lang}
        />
      </div>
    </div>
  )
}

import { notFound } from 'next/navigation'
import { Compass } from 'lucide-react'
import { getDictionary } from '@/lib/i18n/get-dictionary'
import { isSupportedLocale, getDirection } from '@/lib/i18n/config'
import { LanguageSwitcher, ThemeSwitcher } from '@/components/ui'
import { AgentShowcase } from '@/components/ui/agent-showcase'
import { TokenInspector } from '@/components/design-system/token-inspector'
import { getTokens } from '@/components/design-system/token-inventory'
import { LayoutPreview } from '@/components/design-system/layout-preview'
import { Controls } from '@/components/design-system/controls'

export default async function DesignSystemPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isSupportedLocale(lang)) notFound()
  const [dict, tokens] = await Promise.all([getDictionary(lang), getTokens()])
  const ar = lang === 'ar'
  const links = {
    tokens: ar ? 'المتغيرات' : 'Tokens',
    layout: ar ? 'التخطيط' : 'Layout',
    controls: ar ? 'عناصر التحكم' : 'Controls',
    agent: ar ? 'المساعد' : 'Copilot',
  }
  return (
    <div dir={getDirection(lang)}>
      <header className="sticky top-0 z-40 border-b border-border-hairline bg-surface-panel">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <span className="flex items-center gap-2 font-semibold">
            <Compass className="size-6 text-primary" />
            {dict.common.brand}
          </span>
          <div className="flex items-center gap-2">
            <LanguageSwitcher currentLang={lang} />
            <ThemeSwitcher locale={lang} />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-5 border-b border-border-hairline pb-7">
          <h1 className="text-4xl font-semibold ltr:tracking-tight rtl:leading-relaxed sm:text-6xl">
            {ar ? 'نظام التصميم' : 'Design system'}{' '}
            <span className="font-serif font-normal text-primary ltr:italic rtl:font-arabic-serif">
              {ar ? 'ومعرض المكوّنات' : '& component showcase'}
            </span>
          </h1>
          <nav
            aria-label={dict.designSystem.title}
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
          >
            {Object.entries(links).map(([id, label], i) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-center gap-2 rounded-sm font-medium hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-mono text-xs text-primary">0{i + 1}</span>
                {label}
              </a>
            ))}
          </nav>
        </div>
        <TokenInspector tokens={tokens} locale={lang} />
        <LayoutPreview locale={lang} />
        <Controls locale={lang} dict={dict} />
        <AgentShowcase locale={lang} />
      </main>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { TokenRow } from './token-row'
import { Search } from 'lucide-react'
import { Button, Input, Surface } from '@/components/ui'
import type { Locale } from '@/lib/i18n/config'
import type { Token } from './token-inventory'

export function TokenInspector({ tokens, locale }: { tokens: Token[]; locale: Locale }) {
  const ar = locale === 'ar'
  const [group, setGroup] = useState<Token['group']>('primitive')
  const [query, setQuery] = useState('')
  const groups = {
    primitive: ar ? 'القيم الأساسية' : 'Primitives',
    semantic: ar ? 'الاستخدامات' : 'Semantic roles',
    component: ar ? 'المكوّنات' : 'Components',
    theme: ar ? 'خصائص Tailwind' : 'Tailwind theme',
  }
  const search = query.trim().toLowerCase()
  const results = tokens.filter((token) =>
    search
      ? [
          token.name,
          token.light,
          token.dark,
          token.lightValue,
          token.darkValue,
          ...(token.rules?.map((rule) => rule.value) ?? []),
        ].some((value) => value?.toLowerCase().includes(search))
      : token.group === group,
  )
  const placeholder = ar ? 'ابحث بالاسم أو القيمة' : 'Search all names or values'
  return (
    <section id="tokens" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{ar ? 'متغيرات التصميم' : 'Design tokens'}</h2>
        <label className="relative w-full sm:w-72">
          <Search className="absolute start-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            className="ps-9"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={placeholder}
            placeholder={placeholder}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {(Object.keys(groups) as Token['group'][]).map((key, index) => {
          const active = !search && group === key
          return (
            <Button
              key={key}
              variant={active ? 'default' : 'ghost'}
              size="sm"
              aria-pressed={active}
              onClick={() => {
                setGroup(key)
                setQuery('')
              }}
            >
              <span className="font-mono">0{index + 1}</span>
              {groups[key]}
            </Button>
          )
        })}
      </div>
      <Surface border="all" className="rounded-lg">
        <div className="flex flex-wrap justify-between gap-1 border-b border-border-hairline px-4 py-3 text-sm text-muted-foreground">
          <span>{ar ? 'اختَر متغيرًا لعرض قيمه' : 'Select a token to inspect its values'}</span>
          <span role="status" dir="ltr">
            {results.length} / {tokens.length}
          </span>
        </div>
        <div className="grid gap-px bg-border-hairline sm:grid-cols-2 lg:grid-cols-3">
          {results.map((token) => (
            <TokenRow key={token.name} token={token} ar={ar} />
          ))}
        </div>
        {!results.length && (
          <p className="p-6">{ar ? 'مفيش نتائج مطابقة' : 'No matching tokens'}</p>
        )}
      </Surface>
    </section>
  )
}

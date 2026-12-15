import { ChevronDown } from 'lucide-react'
import type { Token } from './token-inventory'

export function TokenRow({ token, ar }: { token: Token; ar: boolean }) {
  const { name, light, dark, rules } = token
  const color =
    name.startsWith('--color-') || /^(#|rgba?\(|var\(--primitive)/.test(light ?? dark ?? '')
  const value = light ?? dark
  return (
    <details className="group min-w-0 bg-surface-panel">
      <summary className="flex cursor-pointer items-center gap-3 p-4 hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        {color ? (
          <span
            className="size-11 shrink-0 rounded-md border border-border-hairline"
            style={{ backgroundColor: token.group === 'theme' ? value : `var(${name}, ${value})` }}
          />
        ) : (
          <span
            className="grid size-11 shrink-0 place-items-center bg-muted font-mono text-xs"
            style={{
              borderRadius: name.startsWith('--radius') ? value : undefined,
              fontFamily: name.startsWith('--font') ? value : undefined,
            }}
          >
            {name.startsWith('--font') ? 'Aa' : '↔'}
          </span>
        )}
        <span className="min-w-0 flex-1 font-mono text-xs leading-5 wrap-anywhere">
          <bdi dir="ltr">{name}</bdi>
          <span className="block text-muted-foreground">
            <bdi dir="ltr">
              {rules ? (
                rules[0].value
              ) : (
                <>
                  <span className="dark:hidden">{light ?? (ar ? 'داكن فقط' : 'Dark only')}</span>
                  <span className="hidden dark:inline">{dark ?? light}</span>
                </>
              )}
            </bdi>
          </span>
        </span>
        <ChevronDown className="size-4 shrink-0 group-open:rotate-180" />
      </summary>
      <div className="space-y-2 px-4 pb-4 text-xs wrap-anywhere">
        {rules
          ? rules.map((rule) => (
              <p key={rule.selector} dir="ltr" className="font-mono">
                {rule.selector} → {rule.value}
              </p>
            ))
          : [
              [ar ? 'فاتح' : 'Light', token.lightValue],
              [ar ? 'داكن' : 'Dark', token.darkValue],
            ].map(([label, raw]) => (
              <p key={label} className="flex items-center justify-between gap-2">
                {color && raw && (
                  <span
                    aria-hidden="true"
                    className="size-5 shrink-0 rounded-sm border border-border"
                    style={{ backgroundColor: raw }}
                  />
                )}
                <span className="me-auto">{label}</span>
                <bdi dir="ltr" className="font-mono">
                  {raw ?? '—'}
                </bdi>
              </p>
            ))}
      </div>
    </details>
  )
}

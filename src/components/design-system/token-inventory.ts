import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parse } from 'postcss'

export interface Token {
  name: string
  group: 'primitive' | 'semantic' | 'component' | 'theme'
  light?: string
  dark?: string
  lightValue?: string
  darkValue?: string
  rules?: { selector: string; value: string }[]
}

export async function getTokens() {
  'use cache'

  const css = await readFile(join(process.cwd(), 'src/app/globals.css'), 'utf8')
  const tokens = new Map<string, Token>()
  parse(css).walkDecls(/^--/, ({ prop: name, value, parent }) => {
    const selector = parent?.type === 'rule' ? parent.selector : undefined
    const theme = parent?.type === 'atrule' && parent.name === 'theme'
    const component = name.startsWith('--workbench-') || name.startsWith('--landing-')
    const token: Token = tokens.get(name) ?? {
      name,
      group: theme
        ? 'theme'
        : name.startsWith('--primitive-')
          ? 'primitive'
          : component
            ? 'component'
            : 'semantic',
    }
    if (theme || selector === ':root') token.light = value
    else if (selector === '.dark') token.dark = value
    else if (selector) {
      token.group = 'component'
      token.rules = [...(token.rules ?? []), { selector, value }]
    }
    tokens.set(name, token)
  })
  function resolve(token: Token, dark: boolean, seen = new Set<string>()): string | undefined {
    const raw = dark ? (token.dark ?? token.light) : token.light
    const alias = raw?.match(/^var\((--[\w-]+)\)$/)?.[1]
    const target = alias && tokens.get(alias)
    if (!target || seen.has(target.name)) return raw
    seen.add(target.name)
    return resolve(target, dark, seen)
  }
  return [...tokens.values()].map((token) => ({
    ...token,
    lightValue: resolve(token, false),
    darkValue: resolve(token, true),
  }))
}

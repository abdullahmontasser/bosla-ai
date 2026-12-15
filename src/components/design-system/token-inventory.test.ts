import { readFile } from 'node:fs/promises'
import { expect, it } from 'vitest'
import { getTokens } from './token-inventory'

it('includes every declaration from both themes, Tailwind and drawer selectors', async () => {
  const css = await readFile('src/app/globals.css', 'utf8')
  const expected = [...css.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map(([, key, value]) => [
    key,
    value,
  ])
  const tokens = await getTokens()
  const actual = tokens.flatMap((t) =>
    [t.light, t.dark, ...(t.rules ?? []).map((r) => r.value)]
      .filter(Boolean)
      .map((v) => [t.name, v]),
  )
  expect(actual.sort()).toEqual(expected.sort())
  expect(tokens.find((t) => t.name === '--color-surface-panel')).toMatchObject({
    lightValue: '#fbfaf5',
    darkValue: '#0b0f0d',
  })
  expect(tokens.find((t) => t.name === '--primitive-mint-accent')).toMatchObject({
    darkValue: '#45d99a',
    lightValue: undefined,
  })
})

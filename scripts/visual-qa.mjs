import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const baseURL = process.argv[2] ?? 'http://localhost:3001'
const viewports = [
  ['desktop', 1440, 900],
  ['tablet', 768, 1024],
  ['mobile', 375, 812],
]
const scenarios = {
  edit: '[data-testid="hitl-approval-banner"][data-status="pending"]',
  error: '[data-testid="agent-tool-step-badge"][data-status="failed"]',
}
const output = 'scratch/qa'
await mkdir(output, { recursive: true })
const browser = await chromium.launch(
  process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' },
)

async function visit(page, path, locale, theme) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
  assert(response?.ok(), `${path} returned ${response?.status()}`)
  assert.equal(new URL(page.url()).pathname, path)
  const direction = locale === 'ar' ? 'rtl' : 'ltr'
  await page.locator(`html[lang="${locale}"][dir="${direction}"].${theme}`).waitFor()
  await page.evaluate(() => document.fonts.ready)
}

async function capture(page, name, fullPage = false) {
  const path = `${output}/${name}.png`
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  assert(overflow <= 1, `${name} overflows by ${overflow}px`)
  await page.screenshot({
    path,
    fullPage,
    animations: 'disabled',
    caret: 'initial',
    style: 'nextjs-portal { display: none !important }',
  })
  console.log(path)
}

async function verify(locale, theme, [size, width, height]) {
  const page = await browser.newPage({
    baseURL,
    colorScheme: theme,
    viewport: { width, height },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/api/agent**', (route) => {
    errors.push('The specimen attempted to call the live agent')
    return route.abort()
  })
  const name = `design-system-${locale}-${size}-${theme}`
  try {
    if (theme === 'light') {
      await visit(page, `/${locale}`, locale, theme)
      await capture(page, `${locale}-${size}-${width}x${height}`)
    }
    await visit(page, `/${locale}/design-system`, locale, theme)
    await page
      .getByRole('button', { name: locale === 'ar' ? 'اختيار المظهر' : 'Select visual theme' })
      .waitFor()
    await page.locator('[data-scenario="edit"]').waitFor()
    await capture(page, name, true)
    const drawer = page.getByTestId('agent-copilot-content')
    for (const [scenario, selector] of Object.entries(scenarios)) {
      await page.locator(`[data-scenario="${scenario}"]`).click()
      await drawer.locator(selector).waitFor()
      assert.equal(await drawer.getAttribute('data-mode'), width >= 1024 ? 'non-modal' : 'modal')
      assert.equal(await drawer.getAttribute('dir'), locale === 'ar' ? 'rtl' : 'ltr')
      await capture(page, `${name}-${scenario}`)
      await page.keyboard.press('Escape')
      await drawer.waitFor({ state: 'hidden' })
    }
    assert.deepEqual(errors, [], name)
  } finally {
    await page.close()
  }
}

try {
  for (const locale of ['en', 'ar']) {
    for (const theme of ['light', 'dark']) {
      for (const viewport of viewports) await verify(locale, theme, viewport)
    }
  }
} finally {
  await browser.close()
}

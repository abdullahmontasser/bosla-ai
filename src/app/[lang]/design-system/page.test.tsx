// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import DesignSystemPage from './page'

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found')
  },
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/en/design-system',
}))

it('rejects unsupported locales', async () => {
  await expect(DesignSystemPage({ params: Promise.resolve({ lang: 'fr' }) })).rejects.toThrow(
    'not found',
  )
})

it.each(['ar', 'en'])('inspects tokens and opens the actual controls for %s', async (lang) => {
  const ar = lang === 'ar'
  const { container } = render(await DesignSystemPage({ params: Promise.resolve({ lang }) }))
  expect(container.firstElementChild?.getAttribute('dir')).toBe(ar ? 'rtl' : 'ltr')
  expect(screen.getByLabelText(ar ? 'تغيير اللغة' : 'Switch Language')).toBeDefined()
  expect(screen.getByLabelText(ar ? 'اختيار المظهر' : 'Select visual theme')).toBeDefined()
  const input = screen.getByRole('searchbox')
  fireEvent.change(input, { target: { value: '--surface-panel' } })
  const panel = screen.getByText('--surface-panel', { selector: 'summary bdi' })
  fireEvent.click(panel)
  expect(panel.closest('details')?.open).toBe(true)
  expect(screen.getAllByText('#0b0f0d').length).toBeGreaterThan(0)
  fireEvent.change(input, { target: { value: 'nonexistent' } })
  expect(screen.queryByText('--surface-panel', { selector: 'summary bdi' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /Tailwind/ }))
  expect(screen.getByText('--font-arabic-serif')).toBeDefined()
  fireEvent.click(screen.getByText(ar ? 'تبديل الجانب' : 'Swap sides'))
  expect(container.querySelector('[data-sidebar-position="end"]')).toBeTruthy()
  fireEvent.click(screen.getByText(ar ? 'فتح النافذة المنبثقة' : 'Open Dialog Modal'))
  expect(screen.getByRole('dialog')).toBeDefined()
  fireEvent.keyDown(document, { key: 'Escape' })
  fireEvent.keyDown(screen.getByText(ar ? 'قائمة الإجراءات' : 'Actions Menu'), { key: 'Enter' })
  expect(screen.getAllByRole('menuitem')).toHaveLength(3)
})

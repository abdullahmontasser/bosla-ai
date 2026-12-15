'use client'

import { useState } from 'react'
import {
  Button,
  SplitWorkbench,
  Surface,
  WorkbenchSection,
  type HairlineBorder,
  type SurfacePadding,
} from '@/components/ui'
import type { Locale } from '@/lib/i18n/config'

import { borders, spacing } from './surface-options'

export function LayoutPreview({ locale }: { locale: Locale }) {
  const ar = locale === 'ar'
  const [desktopOpen, setDesktopOpen] = useState(true)
  const [side, setSide] = useState<'start' | 'end'>('start')
  const [border, setBorder] = useState<HairlineBorder>('all')
  const [padding, setPadding] = useState<SurfacePadding>('md')
  const title = ar ? 'إعدادات السطح' : 'Surface settings'
  const names = {
    canvas: ar ? 'الخلفية' : 'Canvas',
    panel: ar ? 'اللوحة' : 'Panel',
    elevated: ar ? 'مرتفع' : 'Elevated',
    sunken: ar ? 'غائر' : 'Sunken',
  }
  return (
    <section id="layout" className="scroll-mt-20 space-y-5">
      <h2 className="text-2xl font-semibold">{ar ? 'تخطيط مساحة العمل' : 'Workbench layout'}</h2>
      <SplitWorkbench
        sidebarPosition={side}
        desktopOpen={desktopOpen}
        onDesktopOpenChange={setDesktopOpen}
        className="h-auto min-h-0 rounded-lg border border-border-hairline"
      >
        <SplitWorkbench.Sidebar
          title={title}
          inert={!desktopOpen}
          description={ar ? 'اختَر الحدود والمسافات' : 'Choose borders and spacing'}
        >
          <div className="space-y-4 p-5 text-sm">
            <h3 className="font-semibold">{title}</h3>
            <label className="grid gap-2">
              {ar ? 'الحدود' : 'Border'}
              <select
                className="rounded-md border border-border p-2 focus-visible:ring-2 focus-visible:ring-ring"
                value={border}
                onChange={(e) => setBorder(e.target.value as HairlineBorder)}
              >
                {Object.entries(borders).map(([value, label]) => (
                  <option key={value} value={value}>
                    {ar ? label : value}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2">
              {ar ? 'المسافة الداخلية' : 'Padding'}
              <select
                className="rounded-md border border-border p-2 focus-visible:ring-2 focus-visible:ring-ring"
                value={padding}
                onChange={(e) => setPadding(e.target.value as SurfacePadding)}
              >
                {Object.entries(spacing).map(([value, label]) => (
                  <option key={value} value={value}>
                    {ar ? label : value}
                  </option>
                ))}
              </select>
            </label>
            <SplitWorkbench.Toggle className="lg:hidden">
              {ar ? 'إغلاق' : 'Close'}
            </SplitWorkbench.Toggle>
          </div>
        </SplitWorkbench.Sidebar>
        <SplitWorkbench.Main>
          <WorkbenchSection>
            <WorkbenchSection.Header className="flex-wrap">
              <WorkbenchSection.Title as="h3">{ar ? 'الأسطح' : 'Surfaces'}</WorkbenchSection.Title>
              <WorkbenchSection.Actions>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSide(side === 'start' ? 'end' : 'start')}
                >
                  {ar ? 'تبديل الجانب' : 'Swap sides'}
                </Button>
                <SplitWorkbench.Toggle aria-label={title} />
              </WorkbenchSection.Actions>
            </WorkbenchSection.Header>
            <WorkbenchSection.Content padding="md" className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(names) as (keyof typeof names)[]).map((variant) => (
                <Surface
                  key={variant}
                  variant={variant}
                  border={border}
                  padding={padding}
                  className="rounded-lg"
                >
                  <span className="font-medium">{names[variant]}</span>
                  <code
                    dir="ltr"
                    className="block text-xs text-muted-foreground wrap-anywhere rtl:text-end"
                  >
                    --surface-{variant}
                  </code>
                </Surface>
              ))}
            </WorkbenchSection.Content>
          </WorkbenchSection>
        </SplitWorkbench.Main>
      </SplitWorkbench>
    </section>
  )
}

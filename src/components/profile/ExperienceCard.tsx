'use client'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Surface } from '@/components/ui/surface'
import { useExperienceForm } from '@/hooks/profile/use-experience-form'
import { useExperienceList } from '@/hooks/profile/use-experience-list'
import type { ExperienceCardProps } from '@/hooks/profile/experience'
import { ExperienceRow } from './experience/ExperienceRow'
import { EditDialog, DeleteDialog } from './experience/ExperienceDialogs'

export { hasQuantifiedMetric, type WorkExperienceItem } from '@/hooks/profile/experience'

export function ExperienceCard(props: ExperienceCardProps) {
  return <ExperienceSection key={props.profileId} {...props} />
}

function ExperienceSection(props: ExperienceCardProps) {
  const list = useExperienceList(props)
  const form = useExperienceForm(props)
  const { isAr, busy } = list
  const { experiences } = props
  return (
    <Surface
      padding="lg"
      dir={isAr ? 'rtl' : 'ltr'}
      className="grid grid-cols-1 gap-6 xl:grid-cols-[240px_1fr]"
    >
      <header className="space-y-3">
        <h3 className="text-lg font-bold">{isAr ? 'الخبرات المهنية' : 'Work Experience'}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isAr
            ? 'أضف خبراتك مع صياغة إنجازاتك بمعيار Google XYZ لإبراز أثرك في أنظمة الفرز.'
            : 'Add your career history using Google XYZ formulas to maximize ATS impact.'}
        </p>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => form.edit()}>
          <Plus className="size-4" />
          {isAr ? 'إضافة خبرة' : 'Add Experience'}
        </Button>
      </header>
      <div className="min-w-0 divide-y divide-border-hairline">
        {list.error && !list.deleting && (
          <p role="alert" className="py-2 text-sm text-destructive">
            {list.error}
          </p>
        )}
        {!experiences.length && (
          <div className="space-y-3 py-5 text-center">
            <p>{isAr ? 'لا توجد خبرات مضافة بعد' : 'No work experiences added yet'}</p>
            <Button onClick={() => form.edit()}>
              {isAr ? 'إضافة أول خبرة' : 'Add your first role'}
            </Button>
          </div>
        )}
        {experiences.map((item, index) => (
          <ExperienceRow
            key={item.id}
            item={item}
            list={list}
            index={index}
            last={index === experiences.length - 1}
            edit={form.edit}
            fix={props.onFixBullet}
          />
        ))}
      </div>
      <EditDialog form={form} />
      <DeleteDialog list={list} />
    </Surface>
  )
}

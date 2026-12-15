import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ExperienceForm } from '@/hooks/profile/use-experience-form'
import { BulletAssistant } from './BulletAssistant'

export function BulletFields({ form }: { form: ExperienceForm }) {
  const {
    assistant,
    isAr,
    draft: { bullets },
    setBullet,
    removeBullet,
    update,
  } = form
  return (
    <section className="divide-y divide-border-hairline">
      <header className="flex flex-wrap items-center justify-between gap-2 py-3">
        <h4 className="font-semibold">
          {isAr ? 'أهم الإنجازات والمسؤوليات' : 'Key Achievements & Bullets'}
        </h4>
        <Button
          size="sm"
          variant="outline"
          type="button"
          onClick={() => update({ bullets: [...bullets, ''] })}
        >
          {isAr ? 'إضافة نقطة' : 'Add point'}
        </Button>
      </header>
      {bullets.map((text, index) => {
        const expanded = assistant.active === index
        return (
          <div key={index} className="space-y-2 py-3">
            <div className="flex gap-2">
              <Input
                dir="auto"
                value={text}
                onChange={(e) => setBullet(index, e.target.value)}
                aria-label={(isAr ? 'نقطة ' : 'Point ') + (index + 1)}
                placeholder={
                  isAr
                    ? 'قاد تطوير ميزة أدت لزيادة التفاعل بنسبة 35%'
                    : 'Architected real-time notification engine, reducing latency by 40%'
                }
              />
              {bullets.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label={isAr ? 'حذف النقطة' : 'Delete point'}
                  onClick={() => removeBullet(index)}
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span role="status" className="text-muted-foreground">
                {assistant.feedback(text)}
              </span>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                aria-expanded={expanded}
                onClick={() => assistant.toggle(index)}
              >
                {expanded
                  ? isAr
                    ? 'إغلاق المساعد'
                    : 'Close Assistant'
                  : isAr
                    ? 'مساعد صيغة Google XYZ'
                    : 'Google XYZ Assistant'}
              </Button>
            </div>
            {expanded && <BulletAssistant form={form} index={index} />}
          </div>
        )
      })}
    </section>
  )
}

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { ExperienceForm } from '@/hooks/profile/use-experience-form'

export function BulletAssistant({ form, index }: { form: ExperienceForm; index: number }) {
  const { assistant, isAr, setBullet } = form
  const { x, y, z, setX, setY, setZ, preview, verbs, insert, close } = assistant
  return (
    <div className="space-y-3 border-t border-border-hairline pt-3 text-sm">
      <strong>{isAr ? 'معيار Google XYZ للإنجازات' : 'Google XYZ Impact Formula'}</strong>
      <div className="flex flex-wrap gap-1">
        {verbs.map((verb) => (
          <Button
            key={verb}
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => insert(verb)}
          >
            {verb}
          </Button>
        ))}
      </div>
      <label className="grid gap-1">
        {isAr ? '[س] ما الإنجاز الذي حققته؟' : '[X] What did you accomplish?'}
        <Input
          value={x}
          onChange={(e) => setX(e.target.value)}
          placeholder={
            isAr
              ? 'مثال: قلّصت زمن استجابة واجهة المستخدم'
              : 'e.g. Accelerated API query response time'
          }
        />
      </label>
      <label className="grid gap-1">
        {isAr ? '[ص] كيف قِست هذا الأثر؟' : '[Y] How was it measured? (Impact)'}
        <Input
          value={y}
          onChange={(e) => setY(e.target.value)}
          placeholder={
            isAr
              ? 'مثال: بنسبة 45% وتوفير 80 ساعة عمل شهرياً'
              : 'e.g. by 45% and reduced cloud costs by $12k/year'
          }
        />
      </label>
      <label className="grid gap-1">
        {isAr ? '[ع] عبر تطبيق ماذا؟' : '[Z] By doing what? (Technique/Tools)'}
        <Input
          value={z}
          onChange={(e) => setZ(e.target.value)}
          placeholder={
            isAr
              ? 'مثال: عبر إعادة هيكلة الفهارس'
              : 'e.g. by refactoring database indexes and implementing Redis clustering'
          }
        />
      </label>
      <p className="wrap-anywhere" dir="auto">
        {preview || (isAr ? 'املأ الحقول أعلاه لمعاينة الصيغة' : 'Fill fields to preview formula')}
      </p>
      <Button
        type="button"
        disabled={!x.trim()}
        onClick={() => {
          setBullet(index, preview)
          close()
        }}
      >
        {isAr ? 'اعتماد الصياغة' : 'Apply to Bullet'}
      </Button>
    </div>
  )
}

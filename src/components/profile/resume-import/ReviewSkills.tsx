import { X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { ResumeImport } from '@/hooks/profile/use-resume-import'

export function Skills({ flow }: { flow: ResumeImport }) {
  const { skills, isAr, pending } = flow
  return (
    <div className="space-y-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          skills.add()
        }}
      >
        <Input
          dir="auto"
          aria-label={isAr ? 'مهارة جديدة' : 'New skill'}
          value={skills.input}
          onChange={(e) => skills.setInput(e.target.value)}
          placeholder={
            isAr ? 'أدخل اسم مهارة جديدة واضغط Enter...' : 'Type a new skill and press Enter...'
          }
        />
        <Button type="submit">{isAr ? 'إضافة' : 'Add'}</Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          {skills.count} {isAr ? 'مهارة' : 'skills'}
        </span>
        <Button size="sm" variant="outline" disabled={!skills.count} onClick={skills.categorize}>
          {pending === 'categorize'
            ? isAr
              ? 'جارٍ التصنيف...'
              : 'Categorizing...'
            : isAr
              ? 'تصنيف ذكي (AI)'
              : 'Categorize with AI'}
        </Button>
      </div>
      {!skills.count && <p>{isAr ? 'لم تتم إضافة مهارات بعد.' : 'No skills added yet.'}</p>}
      {skills.groups.map(([category, items]) => (
        <section key={category} className="space-y-2 border-t border-border-hairline pt-3">
          {category && (
            <h4 className="font-semibold">
              <bdi>{category}</bdi>
            </h4>
          )}
          <div className="flex flex-wrap gap-2">
            {items.map(({ name, index }) => (
              <span
                className="inline-flex max-w-full items-center gap-1 bg-surface-sunken ps-2 text-sm"
                key={index}
              >
                <bdi className="wrap-anywhere">{name}</bdi>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={(isAr ? 'حذف المهارة ' : 'Remove skill ') + name}
                  onClick={() => skills.remove(index)}
                >
                  <X className="size-4" />
                </Button>
              </span>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

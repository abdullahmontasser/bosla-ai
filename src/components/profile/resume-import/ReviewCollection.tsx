import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ParsedResumePayload } from '@/lib/validations/parsed-resume'

export interface EditorProps {
  isAr: boolean
  data: ParsedResumePayload
  update: (patch: Partial<ParsedResumePayload>) => void
}

export function Field({
  label,
  value,
  onChange,
  multiline,
  disabled,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  disabled?: boolean
  placeholder?: string
}) {
  const Control = multiline ? Textarea : Input
  return (
    <label className="grid gap-1 text-sm">
      {label}
      <Control
        dir="auto"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

interface CollectionProps<T> {
  items: T[]
  change: (items: T[]) => void
  blank: T
  labels: { add: string; remove: string; empty: string; title: string }
  children: (item: T, edit: (patch: Partial<T>) => void) => React.ReactNode
}

export function Collection<T>({ items, change, blank, labels, children }: CollectionProps<T>) {
  return (
    <div className="divide-y divide-border-hairline">
      {!items.length && <p className="pb-4 text-sm text-muted-foreground">{labels.empty}</p>}
      {items.map((item, index) => (
        <section key={index} className="space-y-3 py-4 first:pt-0">
          <header className="flex items-center justify-between">
            <h4 className="font-semibold">
              {labels.title} {index + 1}
            </h4>
            <Button
              size="icon"
              variant="ghost"
              aria-label={labels.remove}
              onClick={() => change(items.filter((_, i) => i !== index))}
            >
              <Trash2 className="size-4" />
            </Button>
          </header>
          {children(item, (patch) =>
            change(items.map((value, i) => (i === index ? { ...value, ...patch } : value))),
          )}
        </section>
      ))}
      <div className="pt-4">
        <Button variant="outline" onClick={() => change([...items, blank])}>
          <Plus className="size-4" />
          {labels.add}
        </Button>
      </div>
    </div>
  )
}

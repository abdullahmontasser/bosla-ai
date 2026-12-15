import { CheckCircle2, Edit3 } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { Textarea } from '@/components/ui/textarea'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function BulletEditor(
  model: Pick<StudioDraft, 'stream' | 'editor' | 'locale'> & { idx: number; bullet: string },
) {
  const { setExperienceBullets, experienceBullets } = model.stream
  const { setEditingBulletIdx, editingBulletValue, setEditingBulletValue, editingBulletIdx } =
    model.editor
  const { isArabic } = model.locale
  const { idx, bullet } = model
  const isEditing = editingBulletIdx === idx
  return (
    <div className="bg-muted/15 p-3 rounded-lg border border-border/50 space-y-2 group">
      <div className="flex items-start justify-between gap-2.5">
        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />

        {isEditing ? (
          <div className="flex-1 space-y-2">
            <Textarea
              rows={2}
              value={editingBulletValue}
              onChange={(e) => setEditingBulletValue(e.target.value)}
              className="text-xs font-sans"
              autoFocus
            />
            <div className="flex items-center justify-between text-[10px] text-muted-foreground font-mono">
              <span>{editingBulletValue.length} characters</span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingBulletIdx(null)}
                  className="h-6 text-[10px]"
                >
                  {isArabic ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    if (editingBulletValue.trim()) {
                      const next = [...experienceBullets]
                      next[idx] = editingBulletValue.trim()
                      setExperienceBullets(next)
                    }
                    setEditingBulletIdx(null)
                  }}
                  className="h-6 text-[10px]"
                >
                  {isArabic ? 'حفظ' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div
            onClick={() => {
              setEditingBulletIdx(idx)
              setEditingBulletValue(bullet)
            }}
            className="flex-1 cursor-pointer"
            title={isArabic ? 'انقر لتعديل هذا البند' : 'Click to edit bullet'}
          >
            <p className="text-xs text-foreground leading-relaxed">{bullet}</p>
            <div className="flex items-center gap-2 pt-1 text-[10px] text-muted-foreground font-mono opacity-60 group-hover:opacity-100 transition-opacity">
              <span>{bullet.length} chars</span>
              <span>•</span>
              <span className="text-primary flex items-center gap-0.5">
                <Edit3 className="h-2.5 w-2.5" />
                {isArabic ? 'تعديل يدوي' : 'Click to edit'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

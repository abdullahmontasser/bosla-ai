import { Check } from 'lucide-react'

import { RESUME_TEMPLATES } from '@/lib/pdf/templates'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function TemplateGrid(model: Pick<StudioDraft, 'pdf' | 'locale'>) {
  const { selectTemplate, selectedTemplate } = model.pdf
  const { isArabic } = model.locale
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
      {RESUME_TEMPLATES.map((tpl) => {
        const isSelected =
          selectedTemplate === tpl.id ||
          (selectedTemplate === 'executive-classic' && tpl.id === 'executive-navy')
        return (
          <button
            key={tpl.id}
            type="button"
            onClick={() => selectTemplate(tpl.id)}
            className={`flex flex-col text-start p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
              isSelected
                ? 'border-primary bg-primary/10 ring-1 ring-primary shadow-xs'
                : 'border-border/70 bg-card hover:border-primary/40'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: tpl.accentColor }}
                />
                <span className="font-semibold text-foreground text-[11px] truncate">
                  {isArabic ? tpl.nameAr : tpl.nameEn}
                </span>
              </div>
              {isSelected && <Check className="h-3 w-3 text-primary stroke-[3] shrink-0" />}
            </div>
            <span className="text-[9.5px] text-muted-foreground line-clamp-1">
              {isArabic ? tpl.personaAr : tpl.personaEn}
            </span>
          </button>
        )
      })}
    </div>
  )
}

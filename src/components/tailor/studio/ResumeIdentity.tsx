import * as React from 'react'
import { Edit3 } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { Input } from '@/components/ui/input'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function ResumeIdentity(model: Pick<StudioDraft, 'editor' | 'brief' | 'locale'>) {
  const {
    customHeadline,
    setCustomHeadline,
    isEditingHeadline,
    setIsEditingHeadline,
    editableCandidateName,
    editableEmail,
    editablePhone,
    editableLocation,
    editableLinkedIn,
  } = model.editor
  const { initialProfile } = model.brief
  const { isArabic } = model.locale
  return (
    <div className="border-b border-border/60 pb-4 space-y-1.5">
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-serif">
        {editableCandidateName || initialProfile?.candidateName || 'Abdullah Montasser'}
      </h2>

      <div className="flex items-center gap-2">
        {isEditingHeadline ? (
          <div className="flex items-center gap-2 w-full">
            <Input
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              className="h-8 text-xs font-semibold text-primary"
              autoFocus
            />
            <Button
              type="button"
              size="sm"
              onClick={() => setIsEditingHeadline(false)}
              className="h-8 px-2.5 text-xs"
            >
              {isArabic ? 'حفظ' : 'Done'}
            </Button>
          </div>
        ) : (
          <div
            onClick={() => setIsEditingHeadline(true)}
            className="group flex items-center gap-1.5 cursor-pointer hover:opacity-80"
            title={isArabic ? 'انقر لتعديل العنوان المهني' : 'Click to edit headline'}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {customHeadline}
            </p>
            <Edit3 className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        )}
      </div>

      {(() => {
        const contactInfoItems = [
          editableEmail,
          editablePhone,
          editableLocation,
          editableLinkedIn,
        ].filter(Boolean)
        return (
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground pt-1">
            {contactInfoItems.map((item, idx) => (
              <React.Fragment key={idx}>
                <span>{item}</span>
                {idx < contactInfoItems.length - 1 && <span className="opacity-40">•</span>}
              </React.Fragment>
            ))}
          </div>
        )
      })()}
    </div>
  )
}

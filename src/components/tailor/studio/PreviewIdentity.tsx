import * as React from 'react'

import { Input } from '@/components/ui/input'

import type { StudioDraft } from '@/hooks/tailor/useStudioDraft'
export function PreviewIdentity(model: Pick<StudioDraft, 'editor' | 'pdf' | 'styles'>) {
  const {
    customHeadline,
    setCustomHeadline,
    editableCandidateName,
    setEditableCandidateName,
    editableEmail,
    setEditableEmail,
    editablePhone,
    setEditablePhone,
    editableLocation,
    setEditableLocation,
    editableLinkedIn,
    setEditableLinkedIn,
  } = model.editor
  const { canvasAccentColor, isCanvasEditing, currentTemplateDef } = model.pdf
  const { activeBorderColor } = model.styles
  const candidateEmail = editableEmail
  const candidatePhone = editablePhone
  const candidateLocation = editableLocation
  const candidateLinkedIn = editableLinkedIn
  return (
    <div
      className={`border-b pb-3 space-y-1.5 ${
        currentTemplateDef.layoutType === 'centered' ? 'text-center' : ''
      }`}
      style={{ borderBottomColor: activeBorderColor }}
    >
      {isCanvasEditing ? (
        <div className="space-y-2">
          <Input
            value={editableCandidateName}
            onChange={(e) => setEditableCandidateName(e.target.value)}
            className="text-xl sm:text-2xl font-bold tracking-tight bg-muted/20 border-border/80 h-9"
            style={{ color: canvasAccentColor }}
            placeholder="Full Name"
          />
          <Input
            value={customHeadline}
            onChange={(e) => setCustomHeadline(e.target.value)}
            className="text-xs font-semibold uppercase tracking-wider bg-muted/20 border-border/80 h-7"
            placeholder="Target Role / Headline"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
            <Input
              value={editableEmail}
              onChange={(e) => setEditableEmail(e.target.value)}
              placeholder="Email"
              className="h-6 text-[10px] bg-muted/20"
            />
            <Input
              value={editablePhone}
              onChange={(e) => setEditablePhone(e.target.value)}
              placeholder="Phone"
              className="h-6 text-[10px] bg-muted/20"
            />
            <Input
              value={editableLocation}
              onChange={(e) => setEditableLocation(e.target.value)}
              placeholder="Location"
              className="h-6 text-[10px] bg-muted/20"
            />
            <Input
              value={editableLinkedIn}
              onChange={(e) => setEditableLinkedIn(e.target.value)}
              placeholder="LinkedIn / URL"
              className="h-6 text-[10px] bg-muted/20"
            />
          </div>
        </div>
      ) : (
        <>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-tight"
            style={{ color: canvasAccentColor }}
          >
            {editableCandidateName}
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {customHeadline}
          </p>
          {(() => {
            const contactList = [
              candidateEmail,
              candidatePhone,
              candidateLocation,
              candidateLinkedIn,
            ].filter(Boolean)
            return (
              <div
                className={`flex flex-wrap items-center gap-2 text-[10.5px] text-muted-foreground pt-0.5 ${
                  currentTemplateDef.layoutType === 'centered' ? 'justify-center' : ''
                }`}
              >
                {contactList.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <span>{item}</span>
                    {idx < contactList.length - 1 && <span className="opacity-40">•</span>}
                  </React.Fragment>
                ))}
              </div>
            )
          })()}
        </>
      )}
    </div>
  )
}

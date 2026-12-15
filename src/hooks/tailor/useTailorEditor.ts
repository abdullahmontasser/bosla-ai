import * as React from 'react'

import type { AdaptiveStudioWizardProps as Props } from './types'

export function useTailorEditor({ initialProfile, jobTitle }: Props) {
  const [customHeadline, setCustomHeadline] = React.useState<string>(
    initialProfile?.headline || jobTitle || 'Senior Full Stack Engineer (AI Integration)',
  )
  const [isEditingHeadline, setIsEditingHeadline] = React.useState(false)

  const [isEditingSummary, setIsEditingSummary] = React.useState(false)
  const [editingBulletIdx, setEditingBulletIdx] = React.useState<number | null>(null)
  const [editingBulletValue, setEditingBulletValue] = React.useState<string>('')
  const [editableCandidateName, setEditableCandidateName] = React.useState<string>(
    initialProfile?.fullName || initialProfile?.candidateName || 'Abdullah Montasser',
  )
  const [editableEmail, setEditableEmail] = React.useState<string>(
    initialProfile?.email || 'contact@example.com',
  )
  const [editablePhone, setEditablePhone] = React.useState<string>(
    initialProfile?.phone || '+1 (555) 019-2834',
  )
  const [editableLocation, setEditableLocation] = React.useState<string>(
    initialProfile?.location || 'San Francisco, CA',
  )
  const [editableLinkedIn, setEditableLinkedIn] = React.useState<string>(
    initialProfile?.linkedin || initialProfile?.linkedinUrl || 'linkedin.com/in/profile',
  )

  return {
    customHeadline,
    setCustomHeadline,
    isEditingHeadline,
    setIsEditingHeadline,
    isEditingSummary,
    setIsEditingSummary,
    editingBulletIdx,
    setEditingBulletIdx,
    editingBulletValue,
    setEditingBulletValue,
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
  }
}

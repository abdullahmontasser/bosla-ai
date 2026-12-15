import { useState } from 'react'
import type { ExperienceCardProps } from './experience'

export function useExperienceList({ experiences, lang, onExperiencesChange }: ExperienceCardProps) {
  const isAr = lang === 'ar'
  const [deleting, setDeleting] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function confirm(id?: string) {
    if (busy) return
    setDeleting(id)
    setError('')
  }
  async function remove() {
    if (!deleting || busy) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/profile/experiences/' + deleting, { method: 'DELETE' })
      if (!response.ok) throw new Error()
      onExperiencesChange(experiences.filter((item) => item.id !== deleting))
      setDeleting(undefined)
    } catch {
      setError(isAr ? 'فشل حذف الخبرة' : 'Failed to delete work experience')
    } finally {
      setBusy(false)
    }
  }

  async function move(index: number, offset: 1 | -1) {
    const target = index + offset
    if (busy || !experiences[index] || !experiences[target]) return
    setBusy(true)
    setError('')
    const reordered = [...experiences]
    reordered[index] = experiences[target]
    reordered[target] = experiences[index]
    onExperiencesChange(reordered)
    try {
      const response = await fetch('/api/profile/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: 'experiences', itemIds: reordered.map((item) => item.id) }),
      })
      if (!response.ok) throw new Error()
    } catch {
      onExperiencesChange(experiences)
      setError(isAr ? 'تعذّر حفظ ترتيب الخبرات' : 'Failed to save experience order')
    } finally {
      setBusy(false)
    }
  }
  return { isAr, deleting, confirm, remove, move, busy, error }
}
export type ExperienceList = ReturnType<typeof useExperienceList>

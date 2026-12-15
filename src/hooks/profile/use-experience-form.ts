import { useState, type FormEvent } from 'react'
import { experienceDraft, type WorkExperienceItem, type ExperienceCardProps } from './experience'
import { useBulletAssistant } from './use-bullet-assistant'

export function useExperienceForm(props: ExperienceCardProps) {
  const { profileId, experiences, onExperiencesChange, lang } = props
  const isAr = lang === 'ar'
  const [open, setOpen] = useState(false)
  const [item, setItem] = useState<WorkExperienceItem>()
  const [draft, setDraft] = useState(() => experienceDraft())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const assistant = useBulletAssistant(isAr)

  function edit(experience?: WorkExperienceItem) {
    setItem(experience)
    setDraft(experienceDraft(experience))
    assistant.close()
    setError('')
    setOpen(true)
  }
  function update(patch: Partial<typeof draft>) {
    setDraft((prev) => ({ ...prev, ...patch }))
  }
  function setBullet(index: number, text: string) {
    update({ bullets: draft.bullets.map((b, i) => (i === index ? text : b)) })
  }
  function removeBullet(index: number) {
    assistant.close()
    update({ bullets: draft.bullets.filter((_, i) => i !== index) })
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const { jobTitle, companyName, location, startDate, endDate, isCurrent, bullets } = draft
    if (!jobTitle.trim() || !companyName.trim() || !startDate)
      return setError(
        isAr
          ? 'أدخل المسمى الوظيفي واسم الشركة وتاريخ البدء'
          : 'Enter a job title, company and start date.',
      )
    if (!isCurrent && endDate && endDate < startDate)
      return setError(
        isAr ? 'تاريخ الانتهاء يسبق تاريخ البدء' : 'End date cannot precede the start date.',
      )
    setSaving(true)
    setError('')
    try {
      const url = '/api/profile/experiences'
      const response = await fetch(item ? url + '/' + item.id : url, {
        method: item ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(item ? {} : { profileId }),
          companyName: companyName.trim(),
          jobTitle: jobTitle.trim(),
          location: location.trim(),
          startDate: new Date(startDate).toISOString(),
          endDate: isCurrent || !endDate ? null : new Date(endDate).toISOString(),
          isCurrent,
          bullets: bullets.map((text) => text.trim()).filter(Boolean),
          ...(item ? {} : { sortOrder: experiences.length }),
        }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.experience)
        throw new Error(
          result.error ||
            (item ? 'Failed to update work experience' : 'Failed to create work experience'),
        )
      const { experience } = result
      onExperiencesChange(
        item
          ? experiences.map((exp) => (exp.id === experience.id ? experience : exp))
          : [...experiences, experience],
      )
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSaving(false)
    }
  }
  return {
    isAr,
    open,
    edit,
    editing: !!item,
    draft,
    update,
    saving,
    error,
    save,
    assistant,
    setBullet,
    removeBullet,
    close: () => {
      if (!saving) setOpen(false)
    },
  }
}
export type ExperienceForm = ReturnType<typeof useExperienceForm>

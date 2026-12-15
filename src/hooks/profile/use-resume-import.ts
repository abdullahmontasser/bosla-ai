import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { parseResumeAction, commitParsedResumeAction } from '@/app/actions/resume-actions'
import type { ImportResumeModalProps } from '@/components/profile/ImportResumeModal'
import type { ParsedResumePayload, SectionMergeConfig } from '@/lib/validations/parsed-resume'
import { useResumeSkills } from './use-resume-skills'

type Draft = { parsedResumeId: string; data: ParsedResumePayload }
const defaults: SectionMergeConfig = {
  personalInfo: 'replace',
  experiences: 'replace',
  educations: 'replace',
  skills: 'append',
  projects: 'replace',
}

function validateFile(file: File, isAr: boolean) {
  if (file.size > 10 * 1024 * 1024)
    return isAr
      ? 'حجم الملف يتجاوز الحد الأقصى المسموح به (10 ميجابايت).'
      : 'File size exceeds the 10MB limit. Please upload a smaller file.'
  if (
    !/\.(pdf|docx)$/i.test(file.name) &&
    file.type !== 'application/pdf' &&
    file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
    return isAr
      ? 'نوع الملف غير مدعوم. يرجى اختيار ملف PDF أو Word (DOCX).'
      : 'Unsupported file format. Please upload a genuine PDF or Word (DOCX) document.'
}

export function useResumeImport({
  profileId,
  profileLanguage,
  lang,
  onClose,
  onImportSuccess,
}: ImportResumeModalProps) {
  const isAr = lang === 'ar'
  const language = profileLanguage ?? (isAr ? 'AR' : 'EN')
  const [draft, setDraft] = useState<Draft>()
  const [step, setStep] = useState(0)
  const [mergeConfig, setMergeConfig] = useState(defaults)
  const [error, setError] = useState('')
  const [pending, setPending] = useState<'parse' | 'categorize' | 'commit' | 'success'>()
  const lock = useRef(false)
  const [filename, setFilename] = useState('')
  const success = pending === 'success'
  const finish = useEffectEvent(() => {
    onImportSuccess()
    onClose()
  })
  useEffect(() => {
    if (!success) return
    const timer = setTimeout(() => finish(), 1100)
    return () => clearTimeout(timer)
  }, [success])

  async function run(operation: 'parse' | 'categorize' | 'commit', request: () => Promise<void>) {
    if (lock.current) return
    lock.current = true
    setPending(operation)
    setError('')
    try {
      await request()
      if (operation === 'commit') {
        setPending('success')
        return
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : isAr ? 'تعذّر إتمام العملية' : 'Import failed.')
    }
    lock.current = false
    setPending(undefined)
  }

  function upload(file?: File) {
    if (!file || lock.current) return
    const invalid = validateFile(file, isAr)
    if (invalid) return setError(invalid)
    setFilename(file.name)
    return run('parse', async () => {
      const form = new FormData()
      form.append('file', file)
      const result = await parseResumeAction(form)
      if (!result.success || !result.data || !result.parsedResumeId)
        throw new Error(result.error || 'Failed to parse resume.')
      setDraft({ parsedResumeId: result.parsedResumeId, data: result.data })
    })
  }

  function update(patch: Partial<ParsedResumePayload>) {
    setDraft((prev) => prev && { ...prev, data: { ...prev.data, ...patch } })
  }
  const skills = useResumeSkills(draft?.data, update, isAr, language)
  function reset() {
    if (lock.current) return
    setDraft(undefined)
    setStep(0)
    setMergeConfig(defaults)
    setError('')
    setFilename('')
    skills.setInput('')
  }
  function commit() {
    if (!draft) return
    return run('commit', async () => {
      const result = await commitParsedResumeAction({
        parsedResumeId: draft.parsedResumeId,
        targetProfileId: profileId,
        mergeConfig,
        editedData: draft.data,
      })
      if (!result.success)
        throw new Error(result.error || 'Failed to commit updates to master profile.')
    })
  }
  return {
    isAr,
    isTargetAr: language === 'AR',
    draft,
    step,
    setStep,
    mergeConfig,
    setMergeConfig,
    error,
    busy: !!pending,
    pending,
    success,
    filename,
    upload,
    commit,
    reset,
    update,
    skills: { ...skills, categorize: () => run('categorize', skills.categorize) },
    close: () => {
      if (!lock.current) onClose()
    },
  }
}
export type ResumeImport = ReturnType<typeof useResumeImport>

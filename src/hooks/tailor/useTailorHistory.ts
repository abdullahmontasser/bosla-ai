import * as React from 'react'

import { getTailoredResumeHistoryAction, type TailoredJobHistoryItem } from '@/app/actions/tailor'

import type { AdaptiveStudioWizardProps as Props } from './types'

import type { useTailorSteps } from './useTailorSteps'
export function useTailorHistory(
  {
    language,
    jobTitle,
    companyName,
    rawJobDescription,
    status,
    tailoredResumeId,
    onStartTailoring,
    onJobTitleChange,
    onCompanyNameChange,
    onRawJobDescriptionChange,
    onSelectHistoryResume,
  }: Props,
  goToStep: ReturnType<typeof useTailorSteps>['goToStep'],
) {
  const [selection, setSelection] = React.useState(0)
  const [history, setHistory] = React.useState<TailoredJobHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = React.useState(
    typeof getTailoredResumeHistoryAction === 'function',
  )
  const [historyPage, setHistoryPage] = React.useState(1)
  const [pendingHistoryItem, setPendingHistoryItem] = React.useState<TailoredJobHistoryItem | null>(
    null,
  )

  const [existingRoleWarning, setExistingRoleWarning] =
    React.useState<TailoredJobHistoryItem | null>(null)
  // Fetch past tailored roles
  React.useEffect(() => {
    let isMounted = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory([])
    setHistoryPage(1)
    setPendingHistoryItem(null)
    setExistingRoleWarning(null)
    setHistoryLoading(typeof getTailoredResumeHistoryAction === 'function')
    if (typeof getTailoredResumeHistoryAction === 'function') {
      getTailoredResumeHistoryAction(language)
        .then((res) => {
          if (isMounted) setHistory(res?.data || [])
        })
        .catch(() => {
          if (isMounted) setHistory([])
        })
        .finally(() => {
          if (isMounted) setHistoryLoading(false)
        })
    }
    return () => {
      isMounted = false
    }
  }, [language])

  // Deduplicate history strictly by normalized (jobTitle + companyName) to prevent repeated cards
  const deduplicatedHistory = React.useMemo(() => {
    const seen = new Set<string>()
    return history.filter((item) => {
      const normalizedTitle = (item.jobTitle || '').trim().toLowerCase().replace(/\s+/g, ' ')
      const normalizedCompany = (item.companyName || '').trim().toLowerCase().replace(/\s+/g, ' ')
      const key = `${normalizedTitle}:::${normalizedCompany}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [history])

  // Paginate deduplicated history (5 per page)
  const historyPageSize = 5
  const totalHistoryPages = Math.max(1, Math.ceil(deduplicatedHistory.length / historyPageSize))
  const paginatedHistory = React.useMemo(() => {
    const start = (historyPage - 1) * historyPageSize
    return deduplicatedHistory.slice(start, start + historyPageSize)
  }, [deduplicatedHistory, historyPage])

  // Handle click on past job
  const handleSelectHistoryRole = (item: TailoredJobHistoryItem) => {
    const hasDirtyInput =
      rawJobDescription.trim().length > 0 &&
      rawJobDescription.trim() !== item.rawJobDescription.trim()

    if (hasDirtyInput) {
      setPendingHistoryItem(item)
    } else {
      applyHistoryItem(item)
    }
  }

  const applyHistoryItem = (item: TailoredJobHistoryItem) => {
    onJobTitleChange(item.jobTitle)
    onCompanyNameChange(item.companyName)
    onRawJobDescriptionChange(item.rawJobDescription)
    if (item.id !== tailoredResumeId || status !== 'COMPLETED') {
      setSelection((n) => n + 1)
    }
    onSelectHistoryResume?.(item)
    setPendingHistoryItem(null)
    setExistingRoleWarning(null)
    goToStep('resume')
  }

  React.useEffect(() => {
    const handleReset = () => {
      setExistingRoleWarning(null)
      setPendingHistoryItem(null)
    }

    window.addEventListener('reset-tailor-form', handleReset)
    return () => window.removeEventListener('reset-tailor-form', handleReset)
  }, [])
  const handleStartGeneration = () => {
    const normalizedTitle = jobTitle.trim().toLowerCase().replace(/\s+/g, ' ')
    const normalizedCompany = companyName.trim().toLowerCase().replace(/\s+/g, ' ')

    // Check if a tailored resume already exists for this exact job role in history
    const match = history.find((h) => {
      const hTitle = (h.jobTitle || '').trim().toLowerCase().replace(/\s+/g, ' ')
      const hCompany = (h.companyName || '').trim().toLowerCase().replace(/\s+/g, ' ')
      return (
        hTitle.length > 0 &&
        hCompany.length > 0 &&
        hTitle === normalizedTitle &&
        hCompany === normalizedCompany
      )
    })

    if (match) {
      setExistingRoleWarning(match)
      return
    }

    setExistingRoleWarning(null)
    onStartTailoring(false)
  }

  return {
    selection,
    existingRoleWarning,
    setExistingRoleWarning,
    historyLoading,
    historyPage,
    setHistoryPage,
    pendingHistoryItem,
    setPendingHistoryItem,
    deduplicatedHistory,
    totalHistoryPages,
    paginatedHistory,
    handleSelectHistoryRole,
    applyHistoryItem,
    handleStartGeneration,
  }
}

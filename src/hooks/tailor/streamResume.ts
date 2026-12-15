interface TailorRequest {
  profileId: string
  jobTitle: string
  companyName: string
  rawJobDescription: string
  language: 'AR' | 'EN'
  customInstructions?: string
  excludedSkills?: string[]
}
export async function streamResume(
  request: TailorRequest,
  signal: AbortSignal,
  setTailoredResumeId: (id: string) => void,
  setStreamText: (text: string) => void,
) {
  const response = await fetch('/api/tailor', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
    signal: signal,
  })

  if (signal.aborted) return
  if (!response.ok) {
    let errText = 'Generation request failed'
    try {
      const errData = await response.json()
      errText = errData.error || errText
    } catch {
      // fallback
    }
    throw new Error(errText)
  }

  const resumeId = response.headers?.get?.('x-tailored-resume-id')
  if (resumeId) {
    setTailoredResumeId(resumeId)
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error('Failed to read stream from server')
  }

  const decoder = new TextDecoder()
  let accumulated = ''

  while (true) {
    const { done, value } = await reader.read()
    if (signal.aborted) return
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    accumulated += chunk
    setStreamText(accumulated)
  }

  setStreamText(accumulated + decoder.decode())
}

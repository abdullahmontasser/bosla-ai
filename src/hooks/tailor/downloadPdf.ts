import type { pdfDocument } from './pdfDocument'
type ExportPayload = ReturnType<typeof pdfDocument> & {
  templateId: string
  accentColor: string
  fontFamily: string
  pageMode: string
  density: string
}
export async function downloadPdf(
  tailoredResumeId: string,
  targetLang: string,
  payload: ExportPayload,
) {
  const {
    templateId: selectedTemplate,
    accentColor: canvasAccentColor,
    fontFamily: canvasFont,
    pageMode: canvasPageMode,
    density: canvasDensity,
    fullName: editableCandidateName,
  } = payload
  let res = await fetch(`/api/resumes/${tailoredResumeId}/pdf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  // Fallback to GET if POST isn't supported or fails unexpectedly
  if (!res.ok) {
    const exportUrl = `/api/resumes/${tailoredResumeId}/pdf?lang=${targetLang}&template=${selectedTemplate}&pageMode=${canvasPageMode}&density=${canvasDensity}&accentColor=${encodeURIComponent(canvasAccentColor)}&fontFamily=${canvasFont}`
    res = await fetch(exportUrl)
  }

  if (!res.ok) throw new Error('Download failed')
  const blob = await res.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const cleanName = (editableCandidateName || 'Resume')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
  a.download = `${cleanName}_${selectedTemplate}.pdf`
  document.body.appendChild(a)
  try {
    a.click()
  } finally {
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }
}

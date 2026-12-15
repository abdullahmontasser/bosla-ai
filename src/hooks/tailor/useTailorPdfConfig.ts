import { downloadPdf } from './downloadPdf'
import { pdfDocument } from './pdfDocument'
import * as React from 'react'

import { getResumeTemplate, type ResumeTemplateId } from '@/lib/pdf/templates'

import type { AdaptiveStudioWizardProps as Props } from './types'

import { templatePalette } from './palette'
import type { useTailorEditor } from './useTailorEditor'
import type { useTailorStream } from './useTailorStream'
import type { useTailorSkills } from './useTailorSkills'

type Editor = ReturnType<typeof useTailorEditor>
type Stream = ReturnType<typeof useTailorStream>
type Skills = ReturnType<typeof useTailorSkills>

export function useTailorPdfConfig(props: Props, editor: Editor, stream: Stream, skills: Skills) {
  const { selectedTemplate, lang, language, tailoredResumeId, onSelectTemplate } = props
  const isArabic = lang === 'ar'
  const [isTemplateModalOpen, setIsTemplateModalOpen] = React.useState<boolean>(false)
  const initialTpl = getResumeTemplate(selectedTemplate)
  const [canvasFont, setCanvasFont] = React.useState<'sans' | 'serif' | 'mono'>(
    initialTpl.fontFamily === 'serif'
      ? 'serif'
      : initialTpl.fontFamily === 'mono'
        ? 'mono'
        : 'sans',
  )
  const [canvasAccentColor, setCanvasAccentColor] = React.useState<string>(
    initialTpl.accentColor || '#1e3a8a',
  )
  const [canvasDensity, setCanvasDensity] = React.useState<'compact' | 'balanced' | 'relaxed'>(
    'balanced',
  )
  const [canvasPageMode, setCanvasPageMode] = React.useState<'1-page' | '2-pages'>('2-pages')
  const [activePageView, setActivePageView] = React.useState<'both' | 'page1' | 'page2'>('both')

  // Automatically sync accent color and font family when selectedTemplate changes
  React.useEffect(() => {
    const tpl = getResumeTemplate(selectedTemplate)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanvasAccentColor(tpl.accentColor)
    if (tpl.fontFamily === 'serif') setCanvasFont('serif')
    else if (tpl.fontFamily === 'mono') setCanvasFont('mono')
    else setCanvasFont('sans')
  }, [selectedTemplate])

  // Direct Canvas Editing State
  const [isCanvasEditing, setIsCanvasEditing] = React.useState<boolean>(false)
  const [isDownloadingPdf, setIsDownloadingPdf] = React.useState<boolean>(false)
  const [pdfExportError, setPdfExportError] = React.useState<string | null>(null)
  const handleDownloadPdf = async () => {
    if (isDownloadingPdf || !tailoredResumeId) return
    setIsDownloadingPdf(true)
    setPdfExportError(null)
    try {
      const targetLang = language ? language.toLowerCase() : lang

      const payload = {
        ...pdfDocument(props, editor, stream, skills),
        templateId: selectedTemplate,
        accentColor: canvasAccentColor,
        fontFamily: canvasFont,
        pageMode: canvasPageMode,
        density: canvasDensity,
      }

      await downloadPdf(tailoredResumeId, targetLang, payload)
    } catch (err) {
      console.error('PDF export error:', err)
      setPdfExportError(
        isArabic
          ? 'تعذر إنشاء وتنزيل ملف PDF. يرجى المحاولة مرة أخرى.'
          : 'Failed to generate vector PDF. Please check connection and try again.',
      )
    } finally {
      setIsDownloadingPdf(false)
    }
  }
  const currentTemplateDef = getResumeTemplate(selectedTemplate)

  const { activeColorName, colorSwatches } = templatePalette(
    currentTemplateDef,
    canvasAccentColor,
    isArabic,
  )
  function selectTemplate(id: ResumeTemplateId) {
    const tpl = getResumeTemplate(id)
    onSelectTemplate(id)
    setCanvasAccentColor(tpl.accentColor)
    setCanvasFont(tpl.fontFamily === 'serif' || tpl.fontFamily === 'mono' ? tpl.fontFamily : 'sans')
  }
  return {
    selectTemplate,
    selectedTemplate,
    isTemplateModalOpen,
    setIsTemplateModalOpen,
    canvasFont,
    setCanvasFont,
    canvasAccentColor,
    setCanvasAccentColor,
    canvasDensity,
    setCanvasDensity,
    canvasPageMode,
    setCanvasPageMode,
    activePageView,
    setActivePageView,
    isCanvasEditing,
    setIsCanvasEditing,
    isDownloadingPdf,
    pdfExportError,
    setPdfExportError,
    handleDownloadPdf,
    currentTemplateDef,
    activeColorName,
    colorSwatches,
  }
}

import type { getResumeTemplate } from '@/lib/pdf/templates'
export interface ColorSwatchOption {
  hex: string
  nameEn: string
  nameAr: string
}

export const EXECUTIVE_COLOR_PALETTE: ColorSwatchOption[] = [
  { hex: '#1e3a8a', nameEn: 'Oxford Navy', nameAr: 'الكحلي التنفيذي' },
  { hex: '#334155', nameEn: 'Slate Charcoal', nameAr: 'الرمادي الفحمي' },
  { hex: '#047857', nameEn: 'Forest Emerald', nameAr: 'الزمردي الملكي' },
  { hex: '#881337', nameEn: 'Cordovan Wine', nameAr: 'العنابي الكلاسيكي' },
  { hex: '#c2410c', nameEn: 'Warm Amber', nameAr: 'الكهرماني الدافئ' },
  { hex: '#1d4ed8', nameEn: 'Royal Cobalt', nameAr: 'الأزرق الملكي' },
  { hex: '#4338ca', nameEn: 'Tech Indigo', nameAr: 'البنفسجي التقني' },
  { hex: '#111827', nameEn: 'Onyx Monochrome', nameAr: 'الأسود الكلاسيكي' },
]
export function templatePalette(
  currentTemplateDef: ReturnType<typeof getResumeTemplate>,
  canvasAccentColor: string,
  isArabic: boolean,
) {
  function colorName() {
    const current = canvasAccentColor.toLowerCase()
    const found = EXECUTIVE_COLOR_PALETTE.find((c) => c.hex.toLowerCase() === current)
    if (found) return isArabic ? found.nameAr : found.nameEn
    if (current === currentTemplateDef.accentColor.toLowerCase()) {
      return isArabic
        ? `${currentTemplateDef.nameAr} (افتراضي)`
        : `${currentTemplateDef.nameEn} (Default)`
    }
    return canvasAccentColor
  }

  function swatches() {
    const currentTplColor = currentTemplateDef.accentColor.toLowerCase()
    const exists = EXECUTIVE_COLOR_PALETTE.some((c) => c.hex.toLowerCase() === currentTplColor)
    if (!exists) {
      return [
        {
          hex: currentTemplateDef.accentColor,
          nameEn: `${currentTemplateDef.nameEn} (Native)`,
          nameAr: `لون ${currentTemplateDef.nameAr}`,
        },
        ...EXECUTIVE_COLOR_PALETTE,
      ]
    }
    return EXECUTIVE_COLOR_PALETTE
  }

  return { activeColorName: colorName(), colorSwatches: swatches() }
}

export interface WorkExperienceItem {
  id: string
  companyName: string
  jobTitle: string
  location?: string | null
  startDate: string | Date
  endDate?: string | Date | null
  isCurrent: boolean
  bullets: string[]
  sortOrder: number
}

export interface ExperienceCardProps {
  profileId: string
  experiences: WorkExperienceItem[]
  lang: string
  onExperiencesChange: (updated: WorkExperienceItem[]) => void
  onFixBullet?: (experienceId: string, bulletIndex: number, bulletText: string) => void
}

/** Quantifiable measures: numbers, %, $, scale, volume, or time figures */
const MEASURE_REGEX =
  /[0-9٠-٩۰-۹]|[%٪]|\b(?:usd|eur|gbp|sar|aed|egp|kwd|qar|bhd|omr|jod|inr|cad)\b|[$€£¥₹]|ر\.س|د\.إ|ج\.م|مليون|مليار|ألف|\b(?:million|billion|thousand)\b|\b(?:users|clients|customers|requests|tickets|records|hours|days|weeks|months)\b|مستخدم|عميل|عملاء|طلبات|ساعات|أيام|أسابيع/i

export function hasQuantifiedMetric(text: string): boolean {
  return MEASURE_REGEX.test(text)
}

export const POPULAR_VERBS = {
  EN: [
    'Architected',
    'Accelerated',
    'Engineered',
    'Spearheaded',
    'Optimized',
    'Delivered',
    'Reduced',
  ],
  AR: ['قاد', 'طوّر', 'هندس', 'أتمت', 'حسّن', 'أنشأ', 'قلّص'],
}

function dateInput(value?: Date | string | null) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export function experienceDraft(item?: WorkExperienceItem) {
  return {
    companyName: item?.companyName ?? '',
    jobTitle: item?.jobTitle ?? '',
    location: item?.location ?? '',
    startDate: dateInput(item?.startDate),
    endDate: dateInput(item?.endDate),
    isCurrent: item?.isCurrent ?? false,
    bullets: item?.bullets.length ? item.bullets : [''],
  }
}

export function formatPeriod(item: WorkExperienceItem, isAr: boolean) {
  const formatter = new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const format = (value?: Date | string | null) =>
    dateInput(value) ? formatter.format(new Date(value!)) : ''
  const end = item.isCurrent ? (isAr ? 'حتى الآن' : 'Present') : format(item.endDate)
  return [format(item.startDate), end].filter(Boolean).join(' – ')
}

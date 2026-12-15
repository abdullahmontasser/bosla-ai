import type { HairlineBorder, SurfacePadding } from '@/components/ui'

export const borders: Record<HairlineBorder, string> = {
  all: 'كل الجوانب',
  none: 'بدون',
  top: 'أعلى',
  bottom: 'أسفل',
  start: 'البداية',
  end: 'النهاية',
  x: 'جانبي',
  y: 'أعلى وأسفل',
}
export const spacing: Record<SurfacePadding, string> = {
  none: 'بدون',
  sm: 'صغيرة',
  md: 'متوسطة',
  lg: 'كبيرة',
}

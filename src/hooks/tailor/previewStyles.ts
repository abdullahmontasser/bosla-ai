import type { useTailorPdfConfig } from './useTailorPdfConfig'
export function previewStyles({
  canvasFont,
  canvasDensity,
  canvasAccentColor,
}: ReturnType<typeof useTailorPdfConfig>) {
  const activeFontClass =
    canvasFont === 'serif' ? 'font-serif' : canvasFont === 'mono' ? 'font-mono' : 'font-sans'
  const densityClass =
    canvasDensity === 'compact'
      ? 'p-5 sm:p-6 space-y-4 text-[11px]'
      : canvasDensity === 'relaxed'
        ? 'p-8 sm:p-10 space-y-7 text-sm'
        : 'p-6 sm:p-8 space-y-5 text-xs'

  // Dynamic accent border rule that synchronizes with the chosen canvas accent color
  const activeBorderColor =
    canvasAccentColor === '#111827' || canvasAccentColor === '#000000'
      ? '#111827'
      : canvasAccentColor

  return { activeFontClass, densityClass, activeBorderColor }
}

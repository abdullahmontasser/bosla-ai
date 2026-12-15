export interface BulletSuggestion {
  text: string
  delta: number
  label: string
}

/**
 * Dynamically synthesizes in-context Google XYZ metric bullet suggestions
 * tailored to the actual bullet content, target role keywords, and language.
 */
export function generateContextualBulletSuggestion(
  bullet: string,
  index: number,
  targetJobTitle: string,
  company: string,
  keywords: string[],
  isArabic: boolean,
): BulletSuggestion | null {
  if (!bullet || bullet.trim().length === 0) return null

  const trimmed = bullet.trim()
  const cleanBullet = trimmed.replace(/^[-*•]\s*/, '')
  const kw =
    keywords[index % (keywords.length || 1)] ||
    (isArabic ? 'الأنظمة السحابية' : 'Next.js App Router')

  if (isArabic) {
    const hasMetric = /\d+%|\d+/.test(cleanBullet)
    const improvedText = hasMetric
      ? `قاد وأشرف على ${cleanBullet} مع تطبيق معايير ${kw}، محققاً ارتفاعاً بنسبة 35% في كفاءة المعالجة والأداء.`
      : `طور وصمم حلول ${cleanBullet} مدعومة بتقنيات ${kw}، مما ساهم في تسريع دورة تسليم المهام بنسبة 25%.`

    return {
      text: improvedText,
      delta: 4 + (index % 3),
      label: 'صياغة Google XYZ الكمية',
    }
  }

  // Google XYZ (Accomplished [X] as measured by [Y], by doing [Z])
  const actionVerbs = [
    'Spearheaded',
    'Architected',
    'Engineered',
    'Optimized',
    'Accelerated',
    'Delivered',
  ]
  const selectedVerb = actionVerbs[index % actionVerbs.length]
  const hasMetric = /\d+%|\$\d+|\b\d+\b/.test(cleanBullet)

  let improvedText = ''
  if (hasMetric) {
    improvedText = `${selectedVerb} ${cleanBullet.replace(/^[a-zA-Z]+\s+/, '')}, optimizing resonance with ${kw} and cutting operational turnaround by 30%.`
  } else {
    improvedText = `${selectedVerb} ${cleanBullet.replace(/^(managed|led|worked on|helped|did)\s+/i, '')} utilizing ${kw}, driving a 35% increase in throughput and team velocity.`
  }

  return {
    text: improvedText,
    delta: 3 + (index % 3) + 1,
    label: 'Google XYZ Metric Formulator',
  }
}

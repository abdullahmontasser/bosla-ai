import { useState } from 'react'
import { startsWithActionVerb } from '@/lib/text/action-verbs'
import { hasQuantifiedMetric, POPULAR_VERBS } from './experience'

export function useBulletAssistant(isAr: boolean) {
  const [active, setActive] = useState<number | null>(null)
  const [x, setX] = useState('')
  const [y, setY] = useState('')
  const [z, setZ] = useState('')
  const lang = isAr ? 'AR' : 'EN'
  function toggle(index: number) {
    setX('')
    setY('')
    setZ('')
    setActive(active === index ? null : index)
  }
  function insert(verb: string) {
    setX(verb + ' ' + x.replace(/^[a-zA-Z\u0600-\u06FF]+\s*/, ''))
  }
  function feedback(text: string) {
    if (!text.trim())
      return isAr ? 'اكتب إنجازك أو استخدم المساعد أدناه' : 'Write achievement or use XYZ assistant'
    const verb = startsWithActionVerb(text, lang)
      ? isAr
        ? 'فعل حركة قوي'
        : 'Strong Verb'
      : isAr
        ? 'ابدأ بفعل حركة (قاد، طوّر)'
        : 'Start with action verb'
    const metric = hasQuantifiedMetric(text)
      ? isAr
        ? 'مقياس كمي'
        : 'Metric (XYZ)'
      : isAr
        ? 'أضف مقياساً (+% أو رقم)'
        : 'Add metric (+%, $, 2x)'
    return verb + ' · ' + metric
  }
  let preview = x.trim()
  if (y.trim()) preview += (isAr ? '، مقاساً بـ ' : ', as measured by ') + y.trim()
  if (z.trim()) preview += (isAr ? '، عبر ' : ', by ') + z.trim()
  return {
    active,
    x,
    y,
    z,
    setX,
    setY,
    setZ,
    verbs: POPULAR_VERBS[lang],
    insert,
    toggle,
    preview,
    feedback,
    close: () => setActive(null),
  }
}

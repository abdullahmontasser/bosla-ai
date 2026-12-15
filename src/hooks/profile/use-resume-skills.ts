import { useState } from 'react'
import { categorizeSkillsAction } from '@/app/actions/skills-actions'
import { classifySkillFallback } from '@/lib/skills/classifier'
import type { ParsedResumePayload } from '@/lib/validations/parsed-resume'

export function useResumeSkills(
  data: ParsedResumePayload | undefined,
  update: (patch: Partial<ParsedResumePayload>) => void,
  isAr: boolean,
  language: ParsedResumePayload['language'],
) {
  const [input, setInput] = useState('')
  const skills = data?.skills ?? []
  const categories = (data?.rawMetadata?.skillCategories ?? {}) as Record<string, string>
  const grouped = new Map<string, { name: string; index: number }[]>()
  const hasCategories = Object.keys(categories).length > 0
  skills.forEach((name, index) => {
    const category = hasCategories ? categories[name.trim()] || (isAr ? 'عامة' : 'General') : ''
    const group = grouped.get(category) ?? []
    group.push({ name, index })
    grouped.set(category, group)
  })
  function save(next: string[], skillCategories: Record<string, string>) {
    update({ skills: next, rawMetadata: { ...data?.rawMetadata, skillCategories } })
  }
  function add() {
    const name = input.trim()
    setInput('')
    if (!name || skills.some((skill) => skill.toLowerCase() === name.toLowerCase())) return
    save([...skills, name], {
      ...categories,
      [name]: classifySkillFallback(name, language === 'AR'),
    })
  }
  function remove(index: number) {
    const next = { ...categories }
    delete next[skills[index].trim()]
    save(
      skills.filter((_, i) => i !== index),
      next,
    )
  }
  async function categorize() {
    if (!data || !skills.length) return
    const result = await categorizeSkillsAction({ skills, lang: language })
    if (!result.success)
      throw new Error(
        result.error ||
          (isAr ? 'فشل تصنيف المهارات بالذكاء الاصطناعي' : 'Failed to categorize skills with AI'),
      )
    if (result.categorized.length)
      save(skills, Object.fromEntries(result.categorized.map((s) => [s.name.trim(), s.category])))
  }
  return {
    input,
    setInput,
    add,
    remove,
    categorize,
    groups: Array.from(grouped),
    count: skills.length,
  }
}

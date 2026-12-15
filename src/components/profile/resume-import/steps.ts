import { User, Briefcase, GraduationCap, Wrench, FolderGit2 } from 'lucide-react'
type WizardStep = 'personalInfo' | 'experiences' | 'educations' | 'skills' | 'projects'

interface StepMeta {
  key: WizardStep
  number: string
  labelEn: string
  labelAr: string
  kickerEn: string
  kickerAr: string
  icon: React.ComponentType<{ className?: string }>
}

export const WIZARD_STEPS: StepMeta[] = [
  {
    key: 'personalInfo',
    number: '01',
    labelEn: 'Identity',
    labelAr: 'البيانات الشخصية',
    kickerEn: 'STEP 01 / 05 — PERSONAL IDENTITY',
    kickerAr: 'الخطوة 01 / 05 — البيانات المهنية والشخصية',
    icon: User,
  },
  {
    key: 'experiences',
    number: '02',
    labelEn: 'Experience',
    labelAr: 'الخبرات المهنية',
    kickerEn: 'STEP 02 / 05 — WORK EXPERIENCE',
    kickerAr: 'الخطوة 02 / 05 — سجل الخبرات المهنية',
    icon: Briefcase,
  },
  {
    key: 'educations',
    number: '03',
    labelEn: 'Education',
    labelAr: 'التعليم والمؤهلات',
    kickerEn: 'STEP 03 / 05 — EDUCATION & DEGREES',
    kickerAr: 'الخطوة 03 / 05 — التعليم والمؤهلات الأكاديمية',
    icon: GraduationCap,
  },
  {
    key: 'skills',
    number: '04',
    labelEn: 'Skills',
    labelAr: 'المهارات والتقنيات',
    kickerEn: 'STEP 04 / 05 — SKILLS & COMPETENCIES',
    kickerAr: 'الخطوة 04 / 05 — المهارات والكفاءات',
    icon: Wrench,
  },
  {
    key: 'projects',
    number: '05',
    labelEn: 'Projects',
    labelAr: 'المشاريع البارزة',
    kickerEn: 'STEP 05 / 05 — FEATURED PROJECTS',
    kickerAr: 'الخطوة 05 / 05 — المشاريع والأعمال البارزة',
    icon: FolderGit2,
  },
]

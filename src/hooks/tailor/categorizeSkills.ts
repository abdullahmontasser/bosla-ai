export function categorizeSkills(candidateSkills: string[]) {
  const categories: Array<{
    key: string
    labelEn: string
    labelAr: string
    icon: 'code' | 'cloud' | 'database' | 'ai' | 'arch' | 'award'
    skills: string[]
  }> = [
    {
      key: 'languages',
      labelEn: 'Languages & Frameworks',
      labelAr: 'اللغات وأطر العمل',
      icon: 'code',
      skills: [],
    },
    {
      key: 'cloud',
      labelEn: 'Cloud & Infrastructure',
      labelAr: 'الحوسبة السحابية والبنية التحتية',
      icon: 'cloud',
      skills: [],
    },
    {
      key: 'data',
      labelEn: 'Databases & Storage',
      labelAr: 'قواعد البيانات والتخزين',
      icon: 'database',
      skills: [],
    },
    {
      key: 'ai',
      labelEn: 'AI, Machine Learning & Systems',
      labelAr: 'الذكاء الاصطناعي والأنظمة الذكية',
      icon: 'ai',
      skills: [],
    },
    {
      key: 'architecture',
      labelEn: 'Architecture & Leadership',
      labelAr: 'المعمارية وهندسة النظم',
      icon: 'arch',
      skills: [],
    },
    {
      key: 'specialized',
      labelEn: 'Core Engineering Competencies',
      labelAr: 'الكفاءات الهندسية التخصصية',
      icon: 'award',
      skills: [],
    },
  ]

  const langTerms = [
    'typescript',
    'javascript',
    'python',
    'react',
    'next',
    'vue',
    'angular',
    'node',
    'go',
    'golang',
    'rust',
    'java',
    'c++',
    'c#',
    'ruby',
    'php',
    'html',
    'css',
    'tailwind',
    'sass',
    'redux',
    'zustand',
    'graphql',
    'rest',
  ]
  const cloudTerms = [
    'aws',
    'azure',
    'gcp',
    'google cloud',
    'docker',
    'kubernetes',
    'k8s',
    'terraform',
    'ci/cd',
    'git',
    'github',
    'linux',
    'helm',
    'argocd',
    'serverless',
    'lambda',
  ]
  const dataTerms = [
    'postgresql',
    'postgres',
    'mysql',
    'mongodb',
    'redis',
    'prisma',
    'sql',
    'nosql',
    'elasticsearch',
    'kafka',
    'rabbitmq',
    'dynamodb',
    'supabase',
    'sqlite',
  ]
  const aiTerms = [
    'ai',
    'artificial intelligence',
    'machine learning',
    'ml',
    'deep learning',
    'llm',
    'llms',
    'openai',
    'anthropic',
    'langchain',
    'rag',
    'pytorch',
    'tensorflow',
    'nlp',
    'vision',
    'vector',
    'prompt',
  ]
  const archTerms = [
    'system design',
    'microservices',
    'clean architecture',
    'agile',
    'scrum',
    'leadership',
    'mentorship',
    'tdd',
    'code review',
    'domain',
    'event-driven',
  ]

  candidateSkills.forEach((skill) => {
    const s = skill.toLowerCase()
    if (langTerms.some((t) => s.includes(t))) {
      categories[0].skills.push(skill)
    } else if (cloudTerms.some((t) => s.includes(t))) {
      categories[1].skills.push(skill)
    } else if (dataTerms.some((t) => s.includes(t))) {
      categories[2].skills.push(skill)
    } else if (aiTerms.some((t) => s.includes(t))) {
      categories[3].skills.push(skill)
    } else if (archTerms.some((t) => s.includes(t))) {
      categories[4].skills.push(skill)
    } else {
      categories[5].skills.push(skill)
    }
  })

  return categories.filter((c) => c.skills.length > 0)
}

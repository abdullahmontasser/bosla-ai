/* eslint-disable @typescript-eslint/no-require-imports -- Standalone audit probes. */
const { loader } = require('./extension-probes.cjs')
const assert = require('assert')
let states = [],
  cursor = 0
const react = {
  useState: (value) => {
    const index = cursor++
    if (!(index in states)) states[index] = typeof value === 'function' ? value() : value
    return [states[index], (v) => (states[index] = typeof v === 'function' ? v(states[index]) : v)]
  },
  useEffect: (fn) => fn(),
  useMemo: (fn) => fn(),
}
const load = loader(
  { react },
  {
    setTimeout: (fn) => {
      fn()
      return 1
    },
    clearTimeout: () => {},
    localStorage: { setItem() {} },
  },
)
const { useTailorAts } = load('src/hooks/tailor/useTailorAts.ts')
let appended = []
const model = useTailorAts(
  { lang: 'en', tailoredResumeId: 'synthetic-resume', atsScore: 0 },
  { customHeadline: '' },
  {
    customSummary: '',
    experienceBullets: [],
    isAtsAuditAccepted: false,
    setIsAtsAuditAccepted() {},
  },
  {
    candidateSkills: [],
    setCandidateSkills: (fn) => {
      appended = fn([])
    },
    allJobKeywords: [],
    skillGaps: ['SYNTHETIC_UNVERIFIED_SKILL'],
  },
  { setActiveFixMessage() {} },
)
assert.equal(states[0], 68)
model.handleAcceptAllAtsFixes()
assert.equal(states[0], 98)
assert.equal(appended[0], 'SYNTHETIC_UNVERIFIED_SKILL')
console.log(
  JSON.stringify({
    probe: 'OPT-018 scoring behavior',
    result: 'REPRODUCED using real hook and synthetic React state adapter',
    emptyContentScore: 68,
    acceptAllScore: 98,
    unverifiedSkillAppended: true,
  }),
)
states = []
cursor = 0
const { useTailorOutreach } = load('src/hooks/tailor/useTailorOutreach.ts')
const outgoing = useTailorOutreach(
  {
    lang: 'ar',
    language: 'AR',
    initialProfile: { candidateName: 'Synthetic Candidate' },
    companyName: 'Synthetic Company',
    jobTitle: 'Synthetic Role',
  },
  { candidateSkills: ['Synthetic Skill'] },
  { experienceBullets: ['Synthetic achievement.'] },
)
assert(outgoing.connectionNote.startsWith('Hi!'))
assert(outgoing.emailBody.startsWith('Dear'))
console.log(
  JSON.stringify({
    probe: 'OPT-026 Arabic outreach language',
    result: 'REPRODUCED: AR request produces hardcoded English connection note and email',
    privateDataPrinted: false,
  }),
)
const before = '2026-12-15T13:00:00.000Z'
const display = new Date(before).toISOString().slice(0, 16)
const after = new Date(display).toISOString()
assert.equal(Intl.DateTimeFormat().resolvedOptions().timeZone, 'Africa/Cairo')
assert.equal((new Date(after) - new Date(before)) / 3600000, -2)
console.log(
  JSON.stringify({
    probe: 'OPT-021 exact datetime expressions',
    timezone: 'Africa/Cairo',
    before,
    display,
    after,
    changedHours: -2,
    note: 'Exact source expressions, not a rendered browser interaction',
  }),
)

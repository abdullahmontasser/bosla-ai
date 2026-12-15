/* eslint-disable @typescript-eslint/no-require-imports -- Audit-only Node.js script. */
/* Audit-only probes: in-memory dependencies, no network, database or source writes. */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  ts = require('typescript'),
  assert = require('assert')
const root = process.cwd()
function loader(overrides = {}) {
  const cache = {}
  return function load(file) {
    file = path.resolve(root, file)
    if (cache[file]) return cache[file].exports
    const mod = { exports: {} }
    cache[file] = mod
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText
    const req = (spec) => {
      if (spec in overrides) return overrides[spec]
      if (spec.startsWith('@/') || spec.startsWith('.')) {
        const base = spec.startsWith('@/')
          ? path.join(root, 'src', spec.slice(2))
          : path.resolve(path.dirname(file), spec)
        return load(
          [base, base + '.ts', base + '.tsx', base + '/index.ts'].find(
            (x) => fs.existsSync(x) && fs.statSync(x).isFile(),
          ),
        )
      }
      return require(spec)
    }
    vm.runInThisContext('(function(require,module,exports){' + js + '\n})', { filename: file })(
      req,
      mod,
      mod.exports,
    )
    return mod.exports
  }
}
;(async () => {
  const calls = []
  const foreign = 'cforeignposting000000000001',
    foreignResume = 'cforeignresume0000000000001'
  const prisma = {
    application: {
      findUnique: async (a) => {
        calls.push(['application.findUnique', a])
        return null
      },
      findFirst: async () => null,
      create: async (a) => {
        calls.push(['application.create', a])
        return {
          ...a.data,
          id: 'synthetic-card',
          jobPosting: { rawDescription: 'SYNTHETIC_OTHER_TENANT_DESCRIPTION' },
          tailoredResume: { outreachMessage: 'SYNTHETIC_OTHER_TENANT_OUTREACH' },
        }
      },
    },
    jobPosting: new Proxy(
      {},
      {
        get: (_, k) => async () => {
          throw new Error('Unexpected ownership query: ' + k)
        },
      },
    ),
    tailoredResume: new Proxy(
      {},
      {
        get: (_, k) => async () => {
          throw new Error('Unexpected ownership query: ' + k)
        },
      },
    ),
  }
  const db = loader({ '@/lib/prisma': { prisma } })('src/lib/db/applications.ts')
  const result = await db.createApplication('synthetic-user-a', {
    jobPostingId: foreign,
    tailoredResumeId: foreignResume,
  })
  assert.equal(result.jobPostingId, foreign)
  assert.equal(result.tailoredResumeId, foreignResume)
  assert.equal(calls.filter((x) => x[0] === 'application.create').length, 1)
  console.log(
    JSON.stringify({
      probe: 'OPT-007 relation ownership',
      result:
        'REPRODUCED: foreign IDs reach create and included synthetic relations are returned without ownership queries',
      calls: calls.map((x) => x[0]),
    }),
  )
  const { pdfDocument } = loader()('src/hooks/tailor/pdfDocument.ts')
  const payload = pdfDocument(
    {
      initialProfile: {
        workExperiences: [
          { companyName: 'SYNTHETIC_A', jobTitle: 'A', bullets: ['a'] },
          { companyName: 'SYNTHETIC_B', jobTitle: 'B', bullets: ['b'] },
        ],
      },
      language: 'EN',
    },
    {},
    { customSummary: 'SYNTHETIC', experienceBullets: ['rewritten-a', 'rewritten-b'] },
    { categorizedSkills: [] },
  )
  assert.equal(payload.experiences[0].bullets.length, 2)
  assert.equal(payload.experiences[1].bullets[0].rewritten, 'b')
  assert.equal(payload.experiences[0].startDate, '2021')
  console.log(
    JSON.stringify({
      probe: 'OPT-005 / OPT-006 PDF grounding',
      result:
        'REPRODUCED: all generated bullets assigned to first employer, second retains original; missing date becomes 2021',
      experienceBulletCounts: payload.experiences.map((x) => x.bullets.length),
    }),
  )
  const { createTailoredSnapshot } = loader()('src/lib/ai/tailor-prompt.ts')
  const snapshot = createTailoredSnapshot(
    'SYNTHETIC_ROLE',
    [
      { companyName: 'A', jobTitle: 'A', bullets: ['a1', 'a2'] },
      { companyName: 'B', jobTitle: 'B', bullets: ['b1'] },
    ],
    '### SUMMARY\nSummary\n### BULLETS\n- A rewrite\n- B rewrite',
  )
  assert.equal(snapshot.tailoredExperiences[0].bullets[1].tailored, 'B rewrite')
  console.log(
    JSON.stringify({
      probe: 'OPT-006 snapshot attribution',
      result:
        'REPRODUCED: a flat response changing bullet counts moves a B-labelled rewrite into employer A',
    }),
  )
  const { validateEndpointUrl } = loader()('src/lib/ai/provider-models.ts')
  const checks = [
    'http://127.0.0.1:8080',
    'http://[::ffff:169.254.169.254]:8080',
    'https://synthetic-redirect.example',
  ].map((url) => ({ url, ...validateEndpointUrl(url) }))
  console.log(JSON.stringify({ probe: 'OPT-008 URL policy (no requests)', checks }))
})().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})

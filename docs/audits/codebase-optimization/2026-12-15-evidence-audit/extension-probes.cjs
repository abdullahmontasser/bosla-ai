/* eslint-disable @typescript-eslint/no-require-imports -- Standalone audit probes. */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  ts = require('typescript'),
  assert = require('assert')
function loader(overrides = {}, globals = {}) {
  const cache = {}
  function load(file) {
    file = path.resolve(file)
    if (cache[file]) return cache[file].exports
    const mod = { exports: {} }
    cache[file] = mod
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText
    const req = (spec) => {
      if (Object.hasOwn(overrides, spec)) return overrides[spec]
      if (spec.startsWith('@/') || spec.startsWith('.')) {
        const base = spec.startsWith('@/')
          ? path.join(process.cwd(), 'src', spec.slice(2))
          : path.resolve(path.dirname(file), spec)
        return load(
          [base, base + '.ts', base + '.tsx', base + '/index.ts'].find(
            (p) => fs.existsSync(p) && fs.statSync(p).isFile(),
          ),
        )
      }
      return require(spec)
    }
    vm.runInNewContext(
      '(function(require,module,exports){' + js + '\n})',
      {
        process: { env: { NODE_ENV: 'production' } },
        Buffer,
        URL,
        console: { error() {}, warn() {}, info() {} },
        setTimeout,
        clearTimeout,
        ...globals,
      },
      { filename: file },
    )(req, mod, mod.exports)
    return mod.exports
  }
  return load
}
module.exports = { loader }
if (require.main === module)
  (async () => {
    let stored,
      changes = 0
    const prisma = {
      user: {
        findUnique: async () => ({ id: 'synthetic-user', email: 'synthetic@example.invalid' }),
        update: async () => {
          changes++
          return {}
        },
      },
      passwordResetToken: {
        create: async ({ data }) => {
          stored = { ...data, usedAt: null, user: { email: 'synthetic@example.invalid' } }
          return {}
        },
        findUnique: async () => structuredClone(stored),
        update: async () => ({}),
      },
      $transaction: async (requests) => Promise.all(requests),
    }
    const reset = loader({
      '@/lib/prisma': { prisma },
      '@/lib/email/send-email': {
        isEmailConfigured: () => false,
        sendPasswordResetEmail: async () => ({ success: true }),
      },
      bcryptjs: { hash: async () => 'SYNTHETIC_HASH' },
    })('src/lib/auth/password-reset.ts')
    const response = await reset.requestPasswordReset(
      'synthetic@example.invalid',
      'https://synthetic.example.invalid',
      'en',
    )
    assert.equal(response.success, true)
    assert.equal(typeof response.previewUrl, 'string')
    const syntheticToken = new URL(response.previewUrl).searchParams.get('token')
    assert.equal((await reset.verifyPasswordResetToken(syntheticToken)).valid, true)
    console.log(
      JSON.stringify({
        probe: 'OPT-016 production reset preview',
        result:
          'REPRODUCED: production/no-mail response exposes a valid reset capability to the requester',
        credentialsPrinted: false,
        networkOrDatabase: false,
      }),
    )
    const results = await Promise.all([
      reset.resetPasswordWithToken(syntheticToken, 'Synthet1c!Passphrase_A'),
      reset.resetPasswordWithToken(syntheticToken, 'Synthet1c!Passphrase_B'),
    ])
    assert(results.every((x) => x.success))
    assert.equal(changes, 2)
    console.log(
      JSON.stringify({
        probe: 'OPT-017 concurrent token claim',
        result:
          'REPRODUCED under barrier-free synthetic repository: both callers verify before hashing completes, both unconditional writes succeed',
        successfulWrites: changes,
        caveat: 'Mocked DB boundary; disposable PostgreSQL concurrency test still required',
      }),
    )
    const { AvatarUpdateInputSchema } = loader()('src/lib/validations/profile.ts')
    const svg =
      'data:image/svg+xml;base64,' +
      Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"><script>/* synthetic active content */</script></svg>',
      ).toString('base64')
    assert(AvatarUpdateInputSchema.safeParse({ image: svg }).success)
    const avatar = loader({
      'next/server': require('next/server.js'),
      'next/cache': { revalidatePath() {} },
      '@/auth': { auth: async () => null },
      '@/lib/prisma': { prisma: { user: { findUnique: async () => ({ image: svg }) } } },
      '@/lib/db/profiles': { updateUserAvatar: async () => ({}) },
    })('src/app/api/profile/avatar/route.ts')
    const avatarResponse = await avatar.GET({
      url: 'https://synthetic.example.invalid/api/profile/avatar?u=synthetic-user',
    })
    assert.equal(avatarResponse.status, 200)
    assert.equal(avatarResponse.headers.get('content-type'), 'image/svg+xml')
    assert((await avatarResponse.text()).includes('<script>'))
    console.log(
      JSON.stringify({
        probe: 'OPT-019 active avatar format',
        result:
          'REPRODUCED: schema accepts active SVG and real GET response returns script markup as image/svg+xml without auth for a known user ID',
        browserScriptExecution: 'not tested',
        networkOrDatabase: false,
      }),
    )
  })().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })

import { createServer, type Server } from 'node:http'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST as agentChat } from '@/app/api/agent/route'
import { validateAndFetchModels } from '@/app/actions/provider-settings'

const { settings } = vi.hoisted(() => ({ settings: { endpoint: '' } }))
vi.mock('@/auth', () => ({ auth: async () => ({ user: { id: 'ollama-fixture' } }) }))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    userProviderSetting: {
      findMany: async () => [
        {
          id: 'ollama-fixture',
          provider: 'OLLAMA',
          endpointUrl: settings.endpoint,
          defaultModel: 'fixture',
          isActive: true,
          updatedAt: new Date(),
        },
      ],
    },
  },
}))

const enabled = process.env.BOSLA_TEST_OLLAMA === '1'
const contacts: Array<{ method?: string; path?: string; authorization?: string }> = []
let server: Server
let origin: string

function messageRequest() {
  return new NextRequest('http://localhost:3000/api/agent', {
    method: 'POST',
    body: JSON.stringify({
      context: { page: 'workspace', locale: 'en' },
      messages: [
        { id: 'fixture', role: 'user', parts: [{ type: 'text', text: 'Synthetic request' }] },
      ],
    }),
  })
}

describe.skipIf(!enabled)('Ollama loopback discovery and AI route', () => {
  beforeAll(async () => {
    server = createServer(async (req, res) => {
      contacts.push({ method: req.method, path: req.url, authorization: req.headers.authorization })
      if (req.method === 'GET' && req.url === '/api/tags') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ models: [{ name: 'fixture' }] }))
        return
      }
      if (req.method !== 'POST' || req.url !== '/v1/chat/completions') {
        res.writeHead(404).end()
        return
      }
      await new Promise<void>((resolve, reject) => {
        req.once('end', resolve)
        req.once('error', reject)
        req.resume()
      })
      res.writeHead(200, { 'Content-Type': 'text/event-stream' })
      const chunk = { id: 'fixture', object: 'chat.completion.chunk', created: 0, model: 'fixture' }
      res.write(
        'data: ' +
          JSON.stringify({
            ...chunk,
            choices: [{ index: 0, delta: { content: 'Fixture reply' }, finish_reason: null }],
          }) +
          '\n\n',
      )
      res.write(
        'data: ' +
          JSON.stringify({
            ...chunk,
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          }) +
          '\n\n',
      )
      res.end('data: [DONE]\n\n')
    })
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', resolve)
    })
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Fixture did not bind to loopback')
    origin = 'http://127.0.0.1:' + address.port
    settings.endpoint = origin
    vi.stubEnv('OLLAMA_BASE_URL', origin)
  })

  afterAll(async () => {
    vi.unstubAllEnvs()
    if (server?.listening) await new Promise<void>((resolve) => server.close(() => resolve()))
  })

  it('loads models and streams actual chat through the same configured destination', async () => {
    expect(await validateAndFetchModels('OLLAMA')).toEqual({ models: ['fixture'] })
    const response = await agentChat(messageRequest())
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('Fixture reply')
    expect(contacts).toEqual([
      { method: 'GET', path: '/api/tags', authorization: undefined },
      { method: 'POST', path: '/v1/chat/completions', authorization: undefined },
    ])
  })

  it('makes zero requests with a stale binding or a disabled service', async () => {
    const before = contacts.length
    settings.endpoint = 'http://localhost:11434'
    expect((await agentChat(messageRequest())).status).toBe(400)
    expect('error' in (await validateAndFetchModels('OLLAMA', undefined, settings.endpoint))).toBe(
      true,
    )
    vi.stubEnv('OLLAMA_BASE_URL', '')
    expect('error' in (await validateAndFetchModels('OLLAMA'))).toBe(true)
    expect(contacts).toHaveLength(before)
  })
})

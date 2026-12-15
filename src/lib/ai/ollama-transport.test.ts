import { EventEmitter } from 'node:events'
import type { request as httpRequest } from 'node:http'
import { PassThrough } from 'node:stream'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parseOllamaOrigin } from './ollama-config'
import { ollamaFetch } from './ollama-transport'

const origin = 'http://127.0.0.1:11434'
const path = '/api/tags'
const completions = '/v1/chat/completions'

function fixture(statusCode = 200, headers: Record<string, string> = {}) {
  const response = Object.assign(new PassThrough(), { statusCode, headers })
  const request = Object.assign(new EventEmitter(), { end: vi.fn(), destroy: vi.fn() })
  const dial = vi.fn((_, callback) => {
    queueMicrotask(() => callback(response))
    return request
  })
  const transport = ollamaFetch(origin, dial as unknown as typeof httpRequest)
  return { response, request, dial, transport }
}

describe('approved Ollama transport', () => {
  beforeEach(() => vi.stubEnv('OLLAMA_BASE_URL', origin))
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it.each([
    'http://localhost:11434',
    'http://127.1:11434',
    'http://127.0.0.01:11434',
    'http://[::1]:11434',
    'http://203.0.113.1:11434',
    'http://10.1.2.3:1023',
    'http://10.1.2.3:65536',
    'http://user@10.1.2.3:11434',
    'http://10.1.2.3:11434/v1',
    'http://10.1.2.3:11434?',
  ])('rejects unsupported origin %s', (candidate) => {
    expect(parseOllamaOrigin(candidate)).toBeNull()
  })

  it('normalizes the optional root path on an approved private numeric origin', () => {
    expect(parseOllamaOrigin('http://10.1.2.3:11434/')).toBe('http://10.1.2.3:11434')
  })

  it('checks the binding and the exact request before dialing', async () => {
    const { transport, dial } = fixture()
    await expect(transport(origin + path + '?')).rejects.toThrow('Ollama is unavailable')
    await expect(transport(origin + path, { method: 'POST', body: '{}' })).rejects.toThrow(
      'Ollama is unavailable',
    )
    await expect(transport('http://192.0.2.1:11434' + path)).rejects.toThrow(
      'Ollama is unavailable',
    )
    vi.stubEnv('OLLAMA_BASE_URL', 'http://10.1.2.3:11434')
    await expect(transport(origin + path)).rejects.toThrow('Ollama is unavailable')
    expect(dial).not.toHaveBeenCalled()
  })

  it('dials only the configured IP and strips credentials and unsafe response headers', async () => {
    const { transport, dial, response } = fixture(200, {
      'content-type': 'application/json',
      'set-cookie': 'fixture=1',
      location: '/ignored',
    })
    response.end('{"choices":[]}')
    const result = await transport(origin + completions, {
      method: 'POST',
      body: '{}',
      headers: { Authorization: 'Bearer fixture' },
    })
    expect(dial.mock.calls[0][0]).toMatchObject({
      hostname: '127.0.0.1',
      port: 11434,
      path: completions,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': 2 },
    })
    expect(dial.mock.calls[0][0].headers).not.toHaveProperty('Authorization')
    expect(result.headers.has('set-cookie')).toBe(false)
    expect(result.headers.has('location')).toBe(false)
    expect(await result.json()).toEqual({ choices: [] })
  })

  it('rejects redirects without a second request', async () => {
    const { transport, dial, request } = fixture(302, { location: 'http://redirect.example.test' })
    await expect(transport(origin + path)).rejects.toThrow('Ollama is unavailable')
    expect(dial).toHaveBeenCalledTimes(1)
    expect(request.destroy).toHaveBeenCalled()
  })

  it('bounds streamed discovery bodies without a length header', async () => {
    const { transport, request, response } = fixture()
    const result = await transport(origin + path)
    const body = result.arrayBuffer()
    response.end(Buffer.alloc(256 * 1024 + 1))
    await expect(body).rejects.toThrow('Ollama is unavailable')
    expect(request.destroy).toHaveBeenCalled()
  })

  it('destroys the upstream request on caller cancellation', async () => {
    const { transport, request } = fixture()
    const controller = new AbortController()
    const result = await transport(origin + path, { signal: controller.signal })
    const body = result.arrayBuffer()
    controller.abort()
    await expect(body).rejects.toThrow('Ollama is unavailable')
    expect(request.destroy).toHaveBeenCalled()
  })

  it('destroys an idle inference stream', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { transport, request } = fixture()
    const result = await transport(origin + completions, { method: 'POST', body: '{}' })
    const outcome = expect(result.text()).rejects.toThrow('Ollama is unavailable')
    await vi.advanceTimersByTimeAsync(15_000)
    await outcome
    expect(request.destroy).toHaveBeenCalled()
  })
})

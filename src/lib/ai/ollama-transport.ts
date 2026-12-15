import { Agent, request as dial, type ClientRequest, type IncomingMessage } from 'node:http'
import { approvedOllamaOrigin, OLLAMA_UNAVAILABLE } from './ollama-config'

const agent = new Agent({ keepAlive: false })
const DISCOVERY_PATH = '/api/tags'
const INFERENCE_PATH = '/v1/chat/completions'
const INFERENCE_LIMIT = 4 * 1024 * 1024
const DISCOVERY_LIMIT = 256 * 1024

export function ollamaFetch(binding: string, requestHttp = dial): typeof fetch {
  return async (input, init) => {
    const origin = approvedOllamaOrigin()
    const method = init?.method ?? 'GET'
    const destination = typeof input === 'string' || input instanceof URL ? String(input) : ''
    const discovery = method === 'GET' && destination === origin + DISCOVERY_PATH
    const inference = method === 'POST' && destination === origin + INFERENCE_PATH
    if (!origin || binding !== origin || (!discovery && !inference)) {
      console.warn('[ollama] destination_rejected')
      throw new Error(OLLAMA_UNAVAILABLE)
    }

    const body = init?.body
    if (
      (discovery && body != null) ||
      (inference && (typeof body !== 'string' || Buffer.byteLength(body) > INFERENCE_LIMIT))
    ) {
      console.warn('[ollama] request_body_rejected')
      throw new Error(OLLAMA_UNAVAILABLE)
    }

    const { hostname, port } = new URL(origin)
    const signal = init?.signal
    const limit = discovery ? DISCOVERY_LIMIT : INFERENCE_LIMIT

    return new Promise<Response>((resolve, reject) => {
      let upstream: ClientRequest | undefined
      let response: IncomingMessage | undefined
      let stream: ReadableStreamDefaultController<Uint8Array> | undefined
      let finished = false
      let length = 0
      let idle: ReturnType<typeof setTimeout> | undefined

      const headerDeadline = setTimeout(() => stop('headers_timeout'), 3000)
      const totalDeadline = setTimeout(() => stop('total_timeout'), discovery ? 5000 : 120_000)
      const abort = () => stop('aborted')

      function finish() {
        finished = true
        clearTimeout(headerDeadline)
        clearTimeout(totalDeadline)
        clearTimeout(idle)
        signal?.removeEventListener('abort', abort)
      }

      function stop(reason: string) {
        if (finished) return
        finish()
        const error = new Error(OLLAMA_UNAVAILABLE)
        if (reason !== 'aborted' && reason !== 'cancelled') console.warn(`[ollama] ${reason}`)
        if (reason !== 'cancelled') stream?.error(error)
        reject(error)
        response?.destroy()
        upstream?.destroy()
      }

      function resetIdle() {
        if (discovery) return
        clearTimeout(idle)
        idle = setTimeout(() => stop('idle_timeout'), 15_000)
      }

      if (signal?.aborted) return abort()
      signal?.addEventListener('abort', abort, { once: true })
      try {
        upstream = requestHttp(
          {
            hostname,
            port: Number(port),
            family: 4,
            method,
            path: discovery ? DISCOVERY_PATH : INFERENCE_PATH,
            agent,
            headers: inference
              ? {
                  'Content-Type': 'application/json',
                  'Content-Length': Buffer.byteLength(body as string),
                }
              : { Accept: 'application/json' },
          },
          (incoming) => {
            response = incoming
            clearTimeout(headerDeadline)
            const declaredSize = Number(incoming.headers['content-length'])
            if (incoming.statusCode !== 200) return stop('unexpected_status')
            if (declaredSize > limit) return stop('response_too_large')

            incoming.pause()
            incoming.on('error', () => stop('response_failed'))
            incoming.on('aborted', () => stop('response_failed'))
            incoming.on('end', () => {
              if (finished) return
              finish()
              stream?.close()
            })
            const responseBody = new ReadableStream<Uint8Array>({
              start(controller) {
                stream = controller
                incoming.on('data', (chunk: Buffer) => {
                  if (finished) return
                  length += chunk.byteLength
                  if (length > limit) return stop('response_too_large')
                  resetIdle()
                  controller.enqueue(new Uint8Array(chunk))
                  if ((controller.desiredSize ?? 0) <= 0) incoming.pause()
                })
                resetIdle()
              },
              pull() {
                incoming.resume()
              },
              cancel() {
                stop('cancelled')
              },
            })
            const contentType = incoming.headers['content-type'] ?? 'application/json'
            resolve(new Response(responseBody, { headers: { 'Content-Type': contentType } }))
          },
        )
        upstream.on('error', () => stop('connection_failed'))
        upstream.end(body as string | undefined)
      } catch {
        stop('connection_failed')
      }
    })
  }
}

export const OLLAMA_UNAVAILABLE = 'Ollama is unavailable. Check the approved endpoint in settings.'

export function parseOllamaOrigin(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const match = /^http:\/\/((?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}):([1-9]\d{3,4})\/?$/.exec(
    value,
  )
  if (!match || match[0] !== value) return null
  const [, host, port] = match
  const [first, second, ...rest] = host.split('.').map(Number)
  if ([first, second, ...rest].some((part) => part > 255)) return null
  if (Number(port) < 1024 || Number(port) > 65535) return null
  const isPrivate =
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  return host === '127.0.0.1' || isPrivate ? `http://${host}:${port}` : null
}

export function approvedOllamaOrigin() {
  return parseOllamaOrigin(process.env.OLLAMA_BASE_URL)
}

export function isApprovedOllamaBinding(endpoint: unknown) {
  const approved = approvedOllamaOrigin()
  return approved !== null && parseOllamaOrigin(endpoint) === approved
}

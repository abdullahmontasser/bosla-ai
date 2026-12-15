import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getActiveProviderSettings } from '@/lib/db/provider-settings'
import { getProviderModel } from '@/lib/ai/provider-client'
import { AgentRequestSchema } from '@/lib/validations/agent'
import { checkRateLimit, hashClientIdentifier } from '@/lib/telemetry/rate-limiter'
import { buildAgentSystemPrompt } from '@/lib/ai/prompts/agent-prompt'
import { getAgentTools } from '@/lib/ai/agent-tools'
import {
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  pruneMessages,
  type UIMessage,
} from 'ai'

export const maxDuration = 30

const RATE_LIMIT_COUNT = 30
const RATE_LIMIT_WINDOW_MS = 60 * 1000

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  const rateLimitKey = hashClientIdentifier(`agent:${userId}`)
  const rateLimitStatus = checkRateLimit(rateLimitKey, RATE_LIMIT_COUNT, RATE_LIMIT_WINDOW_MS)
  if (!rateLimitStatus.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait a moment before sending more messages.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimitStatus.resetTime - Date.now()) / 1000).toString(),
        },
      },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  const parseResult = AgentRequestSchema.safeParse(body)
  if (!parseResult.success) {
    return NextResponse.json(
      { error: parseResult.error.issues.map((i) => i.message).join(', ') },
      { status: 400 },
    )
  }

  const { messages: rawMessages, context } = parseResult.data

  const activeSettings = await getActiveProviderSettings(userId)
  if (!activeSettings.length) {
    return NextResponse.json(
      {
        error: 'No active AI provider configured. Please configure an active provider in settings.',
      },
      { status: 400 },
    )
  }

  const isOllama = activeSettings[0].provider === 'OLLAMA'
  if (
    isOllama &&
    rawMessages.some((message) => message.parts.some((part) => part.type === 'file'))
  ) {
    return NextResponse.json(
      { error: 'Ollama currently supports text messages only' },
      { status: 400 },
    )
  }

  let model
  try {
    model = getProviderModel(activeSettings[0])
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid provider configuration'
    return NextResponse.json({ error: msg }, { status: 400 })
  }

  const systemPrompt = buildAgentSystemPrompt(
    context.page,
    context.locale,
    context.entityId,
    context.activeJobId,
  )
  const trimmedMessages: UIMessage[] = (rawMessages as UIMessage[]).slice(-20)

  let modelMessages
  try {
    const converted = await convertToModelMessages(trimmedMessages)
    modelMessages = pruneMessages({
      messages: converted,
      reasoning: 'before-last-message',
      toolCalls: 'before-last-message',
    })
  } catch (err) {
    console.error('Failed to convert and prune messages:', err)
    return NextResponse.json({ error: 'Failed to process message history' }, { status: 400 })
  }

  try {
    const result = streamText({
      model,
      ...(isOllama && { maxRetries: 0 }),
      system: systemPrompt,
      messages: modelMessages,
      abortSignal: req.signal,
      tools: getAgentTools(userId),
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    })
  } catch (err) {
    console.error('Failed to initiate agent stream:', isOllama ? 'provider_failed' : err)
    return NextResponse.json({ error: 'Failed to start AI agent stream' }, { status: 502 })
  }
}

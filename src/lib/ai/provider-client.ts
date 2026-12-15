import { createOpenAI } from '@ai-sdk/openai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createGroq } from '@ai-sdk/groq'
import type { DecryptedProviderSetting } from '@/lib/db/provider-settings'
import { wrapLanguageModel, type streamText } from 'ai'
import { approvedOllamaOrigin, isApprovedOllamaBinding, OLLAMA_UNAVAILABLE } from './ollama-config'
import { ollamaFetch } from './ollama-transport'
import { DEFAULT_PROVIDER_MODELS } from './provider-models'

export function getProviderModel(
  setting: DecryptedProviderSetting,
): Parameters<typeof streamText>[0]['model'] {
  const modelName = setting.defaultModel || DEFAULT_PROVIDER_MODELS[setting.provider]

  switch (setting.provider) {
    case 'OPENAI': {
      const openai = createOpenAI({
        apiKey: setting.apiKey || '',
      })
      return openai(modelName)
    }

    case 'ANTHROPIC': {
      const anthropic = createAnthropic({
        apiKey: setting.apiKey || '',
      })
      return anthropic(modelName)
    }

    case 'GEMINI': {
      const google = createGoogleGenerativeAI({
        apiKey: setting.apiKey || '',
      })
      return google(modelName)
    }

    case 'GROQ': {
      const groq = createGroq({
        apiKey: setting.apiKey || '',
      })
      return groq(modelName)
    }

    case 'OLLAMA': {
      const origin = approvedOllamaOrigin()
      if (!origin || !isApprovedOllamaBinding(setting.endpointUrl))
        throw new Error(OLLAMA_UNAVAILABLE)
      const ollama = createOpenAI({
        baseURL: origin + '/v1',
        apiKey: 'ollama',
        fetch: ollamaFetch(origin),
      })
      return wrapLanguageModel({
        model: ollama.chat(modelName),
        middleware: {
          specificationVersion: 'v4',
          async wrapGenerate({ doGenerate }) {
            return safeOllamaResult(doGenerate)
          },
          async wrapStream({ doStream }) {
            const result = await safeOllamaResult(doStream)
            const stream = result.stream.pipeThrough(
              new TransformStream({
                transform(part, controller) {
                  if (part.type === 'error') {
                    controller.enqueue({ type: 'error', error: ollamaResponseError() })
                  } else {
                    controller.enqueue(part)
                  }
                },
              }),
            )
            return { ...result, stream }
          },
        },
      })
    }

    default:
      throw new Error(`Unsupported AI provider: ${String(setting.provider)}`)
  }
}

function ollamaResponseError() {
  console.warn('[ollama] model_response_failed')
  return new Error(OLLAMA_UNAVAILABLE)
}

async function safeOllamaResult<T>(run: () => PromiseLike<T>) {
  try {
    return await run()
  } catch {
    throw ollamaResponseError()
  }
}

/* eslint-disable @typescript-eslint/no-unused-vars */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getProviderModel } from './provider-client'
import type { DecryptedProviderSetting } from '@/lib/db/provider-settings'

const mockOpenAIModel = Object.assign(vi.fn(), {
  chat: vi.fn(() => ({ specificationVersion: 'v4' })),
})
const mockAnthropicModel = vi.fn()
const mockGoogleModel = vi.fn()
const mockGroqModel = vi.fn()

const mockCreateOpenAI = vi.fn((..._args: unknown[]) => mockOpenAIModel)
const mockCreateAnthropic = vi.fn((..._args: unknown[]) => mockAnthropicModel)
const mockCreateGoogle = vi.fn((..._args: unknown[]) => mockGoogleModel)
const mockCreateGroq = vi.fn((..._args: unknown[]) => mockGroqModel)

vi.mock('@ai-sdk/openai', () => ({
  createOpenAI: (args: unknown) => mockCreateOpenAI(args),
}))

vi.mock('@ai-sdk/anthropic', () => ({
  createAnthropic: (args: unknown) => mockCreateAnthropic(args),
}))

vi.mock('@ai-sdk/google', () => ({
  createGoogleGenerativeAI: (args: unknown) => mockCreateGoogle(args),
}))

vi.mock('@ai-sdk/groq', () => ({
  createGroq: (args: unknown) => mockCreateGroq(args),
}))

describe('getProviderModel (covers: AC-5)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('OLLAMA_BASE_URL', 'http://127.0.0.1:11434')
  })

  it('instantiates OpenAI model with decrypted key and default fallback model', () => {
    const setting: DecryptedProviderSetting = {
      id: 'set_1',
      provider: 'OPENAI',
      isActive: true,
      apiKey: 'sk-test-openai',
      endpointUrl: null,
      defaultModel: '',
      updatedAt: new Date(),
    }

    getProviderModel(setting)

    expect(mockCreateOpenAI).toHaveBeenCalledWith({ apiKey: 'sk-test-openai' })
    expect(mockOpenAIModel).toHaveBeenCalledWith('gpt-4o')
  })

  it('instantiates Anthropic model with custom model override', () => {
    const setting: DecryptedProviderSetting = {
      id: 'set_2',
      provider: 'ANTHROPIC',
      isActive: true,
      apiKey: 'sk-ant-test',
      endpointUrl: null,
      defaultModel: 'claude-3-5-sonnet-20241022',
      updatedAt: new Date(),
    }

    getProviderModel(setting)

    expect(mockCreateAnthropic).toHaveBeenCalledWith({ apiKey: 'sk-ant-test' })
    expect(mockAnthropicModel).toHaveBeenCalledWith('claude-3-5-sonnet-20241022')
  })

  it('instantiates Gemini model with google provider', () => {
    const setting: DecryptedProviderSetting = {
      id: 'set_3',
      provider: 'GEMINI',
      isActive: true,
      apiKey: 'AIzaSyTest',
      endpointUrl: null,
      defaultModel: '',
      updatedAt: new Date(),
    }

    getProviderModel(setting)

    expect(mockCreateGoogle).toHaveBeenCalledWith({ apiKey: 'AIzaSyTest' })
    expect(mockGoogleModel).toHaveBeenCalledWith('gemini-2.0-flash')
  })

  it('instantiates Groq model with custom model', () => {
    const setting: DecryptedProviderSetting = {
      id: 'set_4',
      provider: 'GROQ',
      isActive: true,
      apiKey: 'gsk-test',
      endpointUrl: null,
      defaultModel: 'llama-3.3-70b-versatile',
      updatedAt: new Date(),
    }

    getProviderModel(setting)

    expect(mockCreateGroq).toHaveBeenCalledWith({ apiKey: 'gsk-test' })
    expect(mockGroqModel).toHaveBeenCalledWith('llama-3.3-70b-versatile')
  })

  it('instantiates Ollama with a guarded fetch for the approved binding', () => {
    const setting: DecryptedProviderSetting = {
      id: 'set_5',
      provider: 'OLLAMA',
      isActive: true,
      apiKey: null,
      endpointUrl: 'http://127.0.0.1:11434/',
      defaultModel: 'llama3:latest',
      updatedAt: new Date(),
    }

    getProviderModel(setting)

    expect(mockCreateOpenAI).toHaveBeenCalledWith({
      baseURL: 'http://127.0.0.1:11434/v1',
      fetch: expect.any(Function),
      apiKey: 'ollama',
    })
    expect(mockOpenAIModel.chat).toHaveBeenCalledWith('llama3:latest')
  })

  it('rejects a missing Ollama binding before creating a provider client', () => {
    const setting: DecryptedProviderSetting = {
      id: 'set_6',
      provider: 'OLLAMA',
      isActive: true,
      apiKey: null,
      endpointUrl: null,
      defaultModel: '',
      updatedAt: new Date(),
    }

    expect(() => getProviderModel(setting)).toThrow('Ollama is unavailable')
    expect(mockCreateOpenAI).not.toHaveBeenCalled()
  })
})

// @vitest-environment jsdom
import { useState } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { UIMessage } from 'ai'
import { useAgentStorage } from './use-agent-storage'
import { clearStoredAgentChats } from '@/lib/agent-chat-storage'

const message = (id: string): UIMessage => ({
  id,
  role: 'user',
  parts: [{ type: 'text', text: id }],
})

afterEach(() => window.localStorage.clear())

describe('agent chat storage', () => {
  it('restores each scoped conversation and caps saved messages', () => {
    const key = 'bosla:agent-chat:user:tailor:a'
    window.localStorage.setItem(key, JSON.stringify([message('cached')]))
    const { result, rerender } = renderHook(
      ({ entity }) => {
        const [messages, setMessages] = useState<UIMessage[]>([])
        useAgentStorage(
          'user',
          { page: 'tailor', locale: 'en', entityId: entity },
          [],
          messages,
          setMessages,
        )
        return { messages, setMessages }
      },
      { initialProps: { entity: 'a' } },
    )
    expect(result.current.messages.map((item) => item.id)).toEqual(['cached'])
    act(() => result.current.setMessages(Array.from({ length: 55 }, (_, i) => message(String(i)))))
    expect(JSON.parse(window.localStorage.getItem(key)!)).toHaveLength(50)
    rerender({ entity: 'b' })
    expect(result.current.messages).toEqual([])
    expect(window.localStorage.getItem('bosla:agent-chat:user:tailor:b')).toBeNull()
    rerender({ entity: 'a' })
    expect(result.current.messages[0].id).toBe('5')
  })

  it('purges agent conversations on sign out while keeping unrelated storage', () => {
    window.localStorage.setItem('bosla:agent-chat:user:tailor:a', '[]')
    window.localStorage.setItem('bosla:agent-chat:user:tracker:root', '[]')
    window.localStorage.setItem('theme', 'dark')
    clearStoredAgentChats()
    expect(window.localStorage.length).toBe(1)
    expect(window.localStorage.getItem('theme')).toBe('dark')
  })
})

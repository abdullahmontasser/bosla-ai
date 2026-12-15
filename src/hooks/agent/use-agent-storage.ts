'use client'

import { useMemo, useEffect, useCallback, useRef } from 'react'
import type { UIMessage } from 'ai'
import type { AgentContextPayload } from '@/types/agent'

const MAX_CACHED_MESSAGES = 50

export function useAgentStorage(
  userId: string | undefined,
  context: AgentContextPayload,
  initialMessages: UIMessage[] = [],
  messages: UIMessage[],
  setMessages: (messages: UIMessage[]) => void,
) {
  const cacheKey = useMemo(() => {
    const user = userId || 'anonymous'
    const entity = context.entityId ?? 'root'
    return `bosla:agent-chat:${user}:${context.page}:${entity}`
  }, [userId, context.page, context.entityId])

  const restoredInitialMessages = useMemo<UIMessage[]>(() => {
    if (typeof window === 'undefined') return initialMessages
    try {
      const cached = window.localStorage.getItem(cacheKey)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(-MAX_CACHED_MESSAGES)
        }
      }
    } catch (e) {
      console.warn('Failed to restore agent chat from local storage:', e)
    }
    return initialMessages
  }, [cacheKey, initialMessages])

  const restoredKey = useRef<string | null>(null)
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (restoredKey.current !== cacheKey) {
      restoredKey.current = cacheKey
      setMessages(restoredInitialMessages)
      return
    }
    if (!messages || messages.length === 0) return
    try {
      const sliceToCache = messages.slice(-MAX_CACHED_MESSAGES)
      window.localStorage.setItem(cacheKey, JSON.stringify(sliceToCache))
    } catch (e) {
      console.warn('Failed to save agent chat to local storage:', e)
    }
  }, [messages, cacheKey, restoredInitialMessages, setMessages])

  const clearStorage = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(cacheKey)
      } catch (e) {
        console.warn('Failed to clear agent chat local storage:', e)
      }
    }
    setMessages([])
  }, [cacheKey, setMessages])

  return {
    cacheKey,
    restoredInitialMessages,
    clearStorage,
    hasCachedMessages: Boolean(messages && messages.length > 0),
  }
}

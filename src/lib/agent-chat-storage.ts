const AGENT_CHAT_PREFIX = 'bosla:agent-chat:'

export function clearStoredAgentChats() {
  if (typeof window === 'undefined') return
  try {
    const storage = window.localStorage
    const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    for (const key of keys) {
      if (key?.startsWith(AGENT_CHAT_PREFIX)) storage.removeItem(key)
    }
  } catch (error) {
    console.warn('Failed to clear stored agent chats:', error)
  }
}

const STORAGE_KEY_PREFIX = 'downboot:selected-conversation:'

function getStorageKey(userId) {
  return userId ? `${STORAGE_KEY_PREFIX}${userId}` : null
}

export function getStoredConversationId(userId) {
  const key = getStorageKey(userId)
  return key && typeof window !== 'undefined' ? window.localStorage.getItem(key) : null
}

export function setStoredConversationId(userId, conversationId) {
  const key = getStorageKey(userId)
  if (key && typeof window !== 'undefined') {
    window.localStorage.setItem(key, conversationId)
  }
}

export function clearStoredConversationId(userId, expectedConversationId) {
  const key = getStorageKey(userId)
  if (!key || typeof window === 'undefined') {
    return
  }
  if (
    expectedConversationId !== undefined &&
    window.localStorage.getItem(key) !== expectedConversationId
  ) {
    return
  }
  window.localStorage.removeItem(key)
}

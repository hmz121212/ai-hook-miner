import { reactive } from 'vue'

const STORAGE_KEYS = {
  API_KEY: 'ai-hook-miner-api-key',
  API_ENDPOINT: 'ai-hook-miner-api-endpoint',
  API_MODEL: 'ai-hook-miner-api-model',
  HISTORY: 'ai-hook-miner-history',
  FAVORITES: 'ai-hook-miner-favorites'
}

function safeGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage full or unavailable — silent degrade
  }
}

export function useStorage() {
  const apiConfig = reactive({
    key: safeGet(STORAGE_KEYS.API_KEY, ''),
    endpoint: safeGet(STORAGE_KEYS.API_ENDPOINT, 'https://api.deepseek.com/v1/chat/completions'),
    model: safeGet(STORAGE_KEYS.API_MODEL, 'deepseek-chat')
  })

  const history = reactive(safeGet(STORAGE_KEYS.HISTORY, []))
  const favorites = reactive(safeGet(STORAGE_KEYS.FAVORITES, []))

  function saveApiKey(key) {
    apiConfig.key = key
    safeSet(STORAGE_KEYS.API_KEY, key)
  }

  function saveApiEndpoint(endpoint) {
    apiConfig.endpoint = endpoint
    safeSet(STORAGE_KEYS.API_ENDPOINT, endpoint)
  }

  function saveApiModel(model) {
    apiConfig.model = model
    safeSet(STORAGE_KEYS.API_MODEL, model)
  }

  function addToHistory(batch) {
    const entry = {
      id: crypto.randomUUID(),
      topic: batch.topic,
      platform: batch.platform,
      contentType: batch.contentType,
      hooks: batch.hooks,
      createdAt: Date.now()
    }
    history.unshift(entry)
    safeSet(STORAGE_KEYS.HISTORY, history)
    return entry
  }

  function toggleFavorite(hook) {
    const idx = favorites.findIndex(f => f.id === hook.id)
    if (idx >= 0) {
      favorites.splice(idx, 1)
    } else {
      favorites.push({ ...hook, isFavorite: true, favoritedAt: Date.now() })
    }
    safeSet(STORAGE_KEYS.FAVORITES, favorites)

    // also update the hook in history
    for (const entry of history) {
      const h = entry.hooks.find(h => h.id === hook.id)
      if (h) {
        h.isFavorite = !h.isFavorite
      }
    }
    safeSet(STORAGE_KEYS.HISTORY, history)
  }

  function isFavorite(hookId) {
    return favorites.some(f => f.id === hookId)
  }

  function clearHistory() {
    history.length = 0
    safeSet(STORAGE_KEYS.HISTORY, [])
  }

  return {
    apiConfig,
    history,
    favorites,
    saveApiKey,
    saveApiEndpoint,
    saveApiModel,
    addToHistory,
    toggleFavorite,
    isFavorite,
    clearHistory
  }
}

import { ref } from 'vue'
import { buildPrompt } from '../utils/promptBuilder.js'
import { parseResponse } from '../utils/responseParser.js'

const ERROR_MESSAGES = {
  NO_KEY: '请先填写 API Key',
  SUSPICIOUS_KEY: 'Key 格式可能不正确，请检查',
  NETWORK: '网络请求失败，请检查 Endpoint 地址或网络连接',
  UNAUTHORIZED: 'API Key 无效或被撤销，请重新填写',
  RATE_LIMITED: '请求太频繁，请稍后再试（免费 API 通常有速率限制）',
  PARSE_ERROR: 'AI 返回格式异常，已自动重试 1 次',
  DEFAULT: (status) => `服务返回错误 (状态码: ${status})，请稍后重试`
}

export function useHookGenerator() {
  const isLoading = ref(false)
  const error = ref(null)
  const hooks = ref([])

  async function generate({ topic, platform, contentType, apiKey, endpoint, model }) {
    if (!apiKey || !apiKey.trim()) {
      error.value = ERROR_MESSAGES.NO_KEY
      return
    }

    if (apiKey.length < 10) {
      error.value = ERROR_MESSAGES.SUSPICIOUS_KEY
      // don't return — continue anyway
    }

    isLoading.value = true
    hooks.value = []

    const prompt = buildPrompt(topic, platform, contentType)

    const body = JSON.stringify({
      model: model || 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是一个爆款文案生成器。始终返回严格JSON数组。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.9,
      max_tokens: 4000
    })

    const makeRequest = async () => {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 30000)

      try {
        const response = await fetch(endpoint || 'https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body,
          signal: controller.signal
        })

        clearTimeout(timeout)

        if (!response.ok) {
          const statusErrors = {
            401: ERROR_MESSAGES.UNAUTHORIZED,
            429: ERROR_MESSAGES.RATE_LIMITED
          }
          // Try to get API error detail
          let apiMsg = ''
          try {
            const errData = await response.json()
            apiMsg = errData.error?.message || errData.message || ''
          } catch {}
          const baseMsg = statusErrors[response.status] || ERROR_MESSAGES.DEFAULT(response.status)
          throw new Error(apiMsg ? `${baseMsg} — ${apiMsg}` : baseMsg)
        }

        const data = await response.json()
        const content = data.choices?.[0]?.message?.content
        if (!content) {
          throw new Error('AI 返回内容为空，请重试。')
        }
        return content
      } catch (e) {
        clearTimeout(timeout)
        if (e.name === 'AbortError') {
          throw new Error('请求超时（30秒），请检查网络或 API 服务状态')
        }
        throw e
      }
    }

    try {
      let content
      try {
        content = await makeRequest()
      } catch (e) {
        if (e.name === 'AbortError') {
          throw new Error('请求超时（30秒），请检查网络或 API 服务状态')
        }
        if (e.message.includes('Failed to fetch') || e.message.includes('NetworkError') || e.name === 'TypeError') {
          throw new Error(ERROR_MESSAGES.NETWORK)
        }
        throw e
      }

      // Parse with one retry on failure
      let parsed
      try {
        parsed = parseResponse(content, topic, platform, contentType)
      } catch (parseErr) {
        // Retry once
        const retryBody = JSON.stringify({
          model: model || 'deepseek-chat',
          messages: [
            { role: 'system', content: '你是一个爆款文案生成器。始终返回严格JSON数组，不要markdown包裹。' },
            { role: 'user', content: prompt + '\n\n重要：只返回JSON数组，不要任何其他文字。' }
          ],
          temperature: 0.7,
          max_tokens: 4000
        })

        let retryContent
        try {
          const controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 30000)

          try {
            const retryRes = await fetch(endpoint || 'https://api.deepseek.com/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
              },
              body: retryBody,
              signal: controller.signal
            })

            clearTimeout(timeout)

            if (!retryRes.ok) {
              const statusErrors = {
                401: ERROR_MESSAGES.UNAUTHORIZED,
                429: ERROR_MESSAGES.RATE_LIMITED
              }
              let apiMsg = ''
              try {
                const errData = await retryRes.json()
                apiMsg = errData.error?.message || errData.message || ''
              } catch {}
              const baseMsg = statusErrors[retryRes.status] || ERROR_MESSAGES.DEFAULT(retryRes.status)
              throw new Error(apiMsg ? `${baseMsg} — ${apiMsg}` : baseMsg)
            }

            const retryData = await retryRes.json()
            retryContent = retryData.choices?.[0]?.message?.content
          } catch (e) {
            clearTimeout(timeout)
            if (e.name === 'AbortError') {
              throw new Error('请求超时（30秒），请检查网络或 API 服务状态')
            }
            throw e
          }
        } catch (e) {
          if (e.message.includes('Failed to fetch') || e.message.includes('NetworkError')) {
            throw new Error(ERROR_MESSAGES.NETWORK)
          }
          throw new Error(parseErr.message)
        }

        if (!retryContent) {
          throw new Error(parseErr.message)
        }

        parsed = parseResponse(retryContent, topic, platform, contentType)
      }

      hooks.value = parsed
      error.value = null
    } catch (e) {
      error.value = e.message
    } finally {
      isLoading.value = false
    }
  }

  function clearResults() {
    hooks.value = []
    error.value = null
  }

  return { isLoading, error, hooks, generate, clearResults }
}

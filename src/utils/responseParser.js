export function parseResponse(content, topic, platform, contentType) {
  let jsonStr = content.trim()

  // Strip markdown code fences if present
  const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) {
    jsonStr = fenceMatch[1].trim()
  }

  // Try to extract JSON array if wrapped in other text
  const arrayMatch = jsonStr.match(/\[\s*\{[\s\S]*\}\s*\]/)
  if (arrayMatch) {
    jsonStr = arrayMatch[0]
  }

  let hooks

  try {
    hooks = JSON.parse(jsonStr)
  } catch (e) {
    throw new Error('AI 返回格式异常，无法解析为 JSON。请重试。')
  }

  if (!Array.isArray(hooks)) {
    throw new Error('AI 返回的格式不正确，期望数组。请重试。')
  }

  if (hooks.length === 0) {
    throw new Error('AI 未返回任何 Hook，请尝试调整主题描述后重试。')
  }

  return hooks.map((h, i) => ({
    id: crypto.randomUUID(),
    text: h.text || '',
    style: h.style || '未知风格',
    clickScore: typeof h.clickScore === 'number' ? Math.max(0, Math.min(10, h.clickScore)) : 5,
    reason: h.reason || '',
    platform,
    contentType,
    topic,
    isFavorite: false,
    createdAt: Date.now()
  }))
}

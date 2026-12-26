function readTimeoutMs() {
  const raw = Number(process.env.DESTINY_DIET_LLM_TIMEOUT_MS ?? 8000)
  return Number.isFinite(raw) && raw >= 1000 ? raw : 8000
}

export const dietFlags = {
  moduleEnabled: process.env.DESTINY_DIET_ENABLED !== "false",
  buddyEnabled: process.env.DESTINY_DIET_BUDDY_ENABLED !== "false",
  llmTimeoutMs: readTimeoutMs(),
  maxRewriteAttempts: 1,
} as const

export function isDietLlmConfigured() {
  return Boolean(process.env.DESTINY_DIET_LLM_API_KEY?.trim())
}

export function dietLlmBaseUrl() {
  return (process.env.DESTINY_DIET_LLM_BASE_URL?.trim() || "https://api.deepseek.com").replace(/\/+$/, "")
}

export function dietLlmModel() {
  return process.env.DESTINY_DIET_LLM_MODEL?.trim() || "deepseek-flash"
}

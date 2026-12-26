function readTimeoutMs() {
  const raw = Number(process.env.DESTINY_DIET_LLM_TIMEOUT_MS ?? 8000)
  return Number.isFinite(raw) && raw >= 1000 ? raw : 8000
}

function readPositiveInt(name: string, fallback: number, min: number, max: number) {
  const raw = Number(process.env[name] ?? fallback)
  return Number.isFinite(raw) && raw >= min && raw <= max ? Math.floor(raw) : fallback
}

function readRatio(name: string, fallback: number) {
  const raw = Number(process.env[name] ?? fallback)
  return Number.isFinite(raw) && raw > 0 && raw <= 1 ? raw : fallback
}

export const dietFlags = {
  moduleEnabled: process.env.DESTINY_DIET_ENABLED !== "false",
  buddyEnabled: process.env.DESTINY_DIET_BUDDY_ENABLED !== "false",
  llmTimeoutMs: readTimeoutMs(),
  maxRewriteAttempts: 1,
  obsWindowMinutes: readPositiveInt("DESTINY_DIET_OBS_WINDOW_MINUTES", 15, 1, 180),
  obsMinSamples: readPositiveInt("DESTINY_DIET_OBS_MIN_SAMPLES", 20, 5, 500),
  obsFallbackRatio: readRatio("DESTINY_DIET_OBS_FALLBACK_RATIO", 0.8),
  obsSlowMs: readPositiveInt("DESTINY_DIET_OBS_SLOW_MS", 6000, 500, 60000),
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

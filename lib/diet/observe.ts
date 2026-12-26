import { getDietServeHealth, isDietStoreConfigured, recordDietServeEvent } from "./api"
import { dietFlags, isDietLlmConfigured } from "./flags"
import type { DietReadingSource, DietSceneTag } from "./types"

export function shouldTightenDietLlm(input: {
  sampleCount: number
  fallbackRatio: number
  p95Ms: number
  minSamples?: number
  ratioLimit?: number
  slowMs?: number
}) {
  const minSamples = input.minSamples ?? dietFlags.obsMinSamples
  const ratioLimit = input.ratioLimit ?? dietFlags.obsFallbackRatio
  const slowMs = input.slowMs ?? dietFlags.obsSlowMs
  return input.sampleCount >= minSamples && (input.fallbackRatio >= ratioLimit || input.p95Ms >= slowMs)
}

export async function isDietLlmRewriteAllowed() {
  if (!isDietLlmConfigured()) return false
  if (!isDietStoreConfigured()) return true
  try {
    const health = await getDietServeHealth({
      windowMinutes: dietFlags.obsWindowMinutes,
      minSamples: dietFlags.obsMinSamples,
      fallbackRatio: dietFlags.obsFallbackRatio,
      slowMs: dietFlags.obsSlowMs,
    })
    return health.ok && health.payload.tighten !== true
  } catch {
    return true
  }
}

export async function recordTodayServeEvent(input: {
  userToken: string
  sceneTag: DietSceneTag
  source: DietReadingSource
  elapsedMs: number
  llmAttempted: boolean
}) {
  if (!isDietStoreConfigured()) return
  try {
    await recordDietServeEvent(input)
  } catch {
    // 出签成功优先，事件写入失败不挡页面。
  }
}

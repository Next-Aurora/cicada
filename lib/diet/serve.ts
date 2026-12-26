import { getCachedReading, readingCacheKey, setCachedReading } from "./cache"
import { checkPreSafety, guardReadingPayload } from "./compliance"
import { isDietLlmConfigured } from "./flags"
import { rewriteReadingWithDeepSeek } from "./llm"
import { pickFallbackEntry, toReadingPayload } from "./pick"
import { SAFE_FALLBACK_READING } from "./safe-fallback"
import { resolveDayStem, resolveDietDate, resolveSolarTerm } from "./time"
import type { DietElementBucket, DietSceneTag, DietTodayReading } from "./types"

export async function serveTodayReading(input: {
  sceneTag: DietSceneTag
  note: string
  elementBucket?: DietElementBucket
}): Promise<{ ok: true; result: DietTodayReading } | { ok: false; code: "SAFETY_INTERVENTION"; message: string }> {
  const preCheck = checkPreSafety(input.note)
  if (!preCheck.safe) {
    return { ok: false, code: "SAFETY_INTERVENTION", message: preCheck.careMessage ?? "" }
  }

  const date = resolveDietDate()
  const dayStem = resolveDayStem(date)
  const solarTerm = resolveSolarTerm(date)
  const llmEnabled = isDietLlmConfigured()
  const elementBucket = input.elementBucket ?? "balance"
  const cacheKey = readingCacheKey(date, input.sceneTag, input.note, llmEnabled, elementBucket)
  const cached = getCachedReading(cacheKey)
  if (cached) return { ok: true, result: cached }

  const fallback = pickFallbackEntry(date, input.sceneTag, dayStem, elementBucket)
  const draft = toReadingPayload(fallback)
  let reading = draft
  let source: DietTodayReading["source"] = "fallback"

  if (llmEnabled) {
    const rewritten = await rewriteReadingWithDeepSeek({
      date,
      sceneTag: input.sceneTag,
      solarTerm,
      dayStem,
      elementBucket,
      note: input.note,
      draft,
    })
    if (rewritten) {
      const guarded = guardReadingPayload(rewritten)
      if (guarded.ok && guarded.reading) {
        reading = guarded.reading
        source = "llm_guarded"
      }
    }
  }

  const guardedFallback = guardReadingPayload(reading)
  if (!guardedFallback.ok || !guardedFallback.reading) {
    reading = SAFE_FALLBACK_READING
    source = "fallback"
  } else {
    reading = guardedFallback.reading
  }

  const result: DietTodayReading = {
    date,
    sceneTag: input.sceneTag,
    solarTerm,
    dayStem,
    source,
    variantId: fallback.variantId,
    reading,
  }
  setCachedReading(cacheKey, result)
  return { ok: true, result }
}

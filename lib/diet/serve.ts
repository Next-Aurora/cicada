import { getCachedReading, readingCacheKey, setCachedReading } from "./cache"
import { dietCheckinMemoryFingerprint } from "./checkin-memory"
import { checkPreSafety, guardReadingPayload } from "./compliance"
import { rewriteReadingWithDeepSeek } from "./llm"
import { isDietLlmRewriteAllowed } from "./observe"
import { pickFallbackEntry, toReadingPayload } from "./pick"
import { SAFE_FALLBACK_READING } from "./safe-fallback"
import { resolveDayStem, resolveDietDate, resolveSolarTerm } from "./time"
import type { DietCheckinMemory, DietElementBucket, DietSceneTag, DietTodayReading } from "./types"

export async function serveTodayReading(input: {
  sceneTag: DietSceneTag
  note: string
  elementBucket?: DietElementBucket
  checkinMemory?: DietCheckinMemory | null
}): Promise<{ ok: true; result: DietTodayReading } | { ok: false; code: "SAFETY_INTERVENTION"; message: string }> {
  const preCheck = checkPreSafety(input.note)
  if (!preCheck.safe) {
    return { ok: false, code: "SAFETY_INTERVENTION", message: preCheck.careMessage ?? "" }
  }

  const date = resolveDietDate()
  const dayStem = resolveDayStem(date)
  const solarTerm = resolveSolarTerm(date)
  const llmEnabled = await isDietLlmRewriteAllowed()
  const elementBucket = input.elementBucket ?? "balance"
  const checkinMemory = input.checkinMemory ?? null
  const cacheKey = readingCacheKey(
    date,
    input.sceneTag,
    input.note,
    llmEnabled,
    elementBucket,
    dietCheckinMemoryFingerprint(checkinMemory)
  )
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
      checkinMemory,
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

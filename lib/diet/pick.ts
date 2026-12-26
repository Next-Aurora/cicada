import { listFallbackByScene } from "./library"
import { SAFE_FALLBACK_READING } from "./safe-fallback"
import type { DietSceneTag, FallbackEntry, ReadingCompliancePayload } from "./types"

function hashKey(input: string) {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function pickFallbackEntry(
  date: string,
  sceneTag: DietSceneTag,
  dayStem: string,
  elementBucket = "balance"
): FallbackEntry {
  const pool = listFallbackByScene(sceneTag)
  const genericPool = pool.filter((entry) => entry.elementSig === "balance")
  const basePool = genericPool.length > 0 ? genericPool : pool
  const bucketed = elementBucket !== "balance" ? pool.filter((entry) => entry.elementSig === elementBucket) : []
  const stemmedBucket = bucketed.filter((entry) => entry.dayStem === dayStem)
  const stemmed = basePool.filter((entry) => entry.dayStem === dayStem)
  const candidates =
    stemmedBucket.length > 0
      ? stemmedBucket
      : bucketed.length > 0
        ? bucketed
        : stemmed.length > 0
          ? stemmed
          : basePool
  if (candidates.length === 0) {
    return {
      variantId: "fb_safe_default",
      sceneTag,
      cardId: "temperance",
      orientation: "upright",
      elementSig: "balance",
      dayStem,
      ...SAFE_FALLBACK_READING,
    }
  }
  const hashInput =
    elementBucket === "balance" ? `${date}:${sceneTag}:${dayStem}` : `${date}:${sceneTag}:${dayStem}:${elementBucket}`
  const index = hashKey(hashInput) % candidates.length
  return (
    candidates[index] ??
    candidates[0] ?? {
      variantId: "fb_safe_default",
      sceneTag,
      cardId: "temperance",
      orientation: "upright",
      elementSig: "balance",
      dayStem,
      ...SAFE_FALLBACK_READING,
    }
  )
}

export function toReadingPayload(entry: FallbackEntry): ReadingCompliancePayload {
  return {
    cardTitle: entry.cardTitle,
    energySummary: entry.energySummary,
    mealGuidance: entry.mealGuidance,
    antiBingeAction: entry.antiBingeAction,
    closingNote: entry.closingNote,
  }
}

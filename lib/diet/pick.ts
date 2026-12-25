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

export function pickFallbackEntry(date: string, sceneTag: DietSceneTag, dayStem: string): FallbackEntry {
  const pool = listFallbackByScene(sceneTag)
  const stemmed = pool.filter((entry) => entry.dayStem === dayStem)
  const candidates = stemmed.length > 0 ? stemmed : pool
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
  const index = hashKey(`${date}:${sceneTag}:${dayStem}`) % candidates.length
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

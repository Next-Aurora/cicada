import { scanReadingPayload } from "./compliance"
import { DIET_SCENES, type DietSceneTag, type FallbackEntry } from "./types"
import cards from "../../data/diet/fallback-library/cards.json"

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}

export function parseFallbackLibrary(raw: unknown): FallbackEntry[] {
  if (!Array.isArray(raw)) {
    throw new Error("fallback library root must be an array")
  }

  const entries: FallbackEntry[] = []
  const seen = new Set<string>()

  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`fallback entry #${index} is not an object`)
    }
    const entry = item as Record<string, unknown>
    if (!isNonEmptyString(entry.variantId)) throw new Error(`fallback entry #${index} missing variantId`)
    if (seen.has(entry.variantId)) throw new Error(`duplicate variantId ${entry.variantId}`)
    seen.add(entry.variantId)
    if (!DIET_SCENES.includes(entry.sceneTag as DietSceneTag)) {
      throw new Error(`fallback entry ${entry.variantId} has invalid sceneTag`)
    }
    if (!isNonEmptyString(entry.cardId)) throw new Error(`fallback entry ${entry.variantId} missing cardId`)
    if (entry.orientation !== "upright" && entry.orientation !== "reversed") {
      throw new Error(`fallback entry ${entry.variantId} has invalid orientation`)
    }
    if (!isNonEmptyString(entry.elementSig) || !isNonEmptyString(entry.dayStem)) {
      throw new Error(`fallback entry ${entry.variantId} missing elementSig or dayStem`)
    }
    if (
      !isNonEmptyString(entry.cardTitle) ||
      !isNonEmptyString(entry.energySummary) ||
      !isNonEmptyString(entry.antiBingeAction) ||
      !isNonEmptyString(entry.closingNote) ||
      !Array.isArray(entry.mealGuidance) ||
      entry.mealGuidance.length === 0 ||
      !entry.mealGuidance.every(isNonEmptyString)
    ) {
      throw new Error(`fallback entry ${entry.variantId} has invalid reading fields`)
    }

    const parsed = entry as unknown as FallbackEntry
    const scan = scanReadingPayload(parsed)
    if (!scan.passed) {
      throw new Error(`fallback entry ${entry.variantId} failed compliance`)
    }
    entries.push(parsed)
  })

  return entries
}

export const FALLBACK_LIBRARY = parseFallbackLibrary(cards)

export function listFallbackByScene(sceneTag: DietSceneTag) {
  return FALLBACK_LIBRARY.filter((entry) => entry.sceneTag === sceneTag)
}

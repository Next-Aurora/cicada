export const DIET_SCENES = ["daily_anchor", "tea", "meal", "rescue"] as const

export type DietSceneTag = (typeof DIET_SCENES)[number]

export type DietOrientation = "upright" | "reversed"

export interface ReadingCompliancePayload {
  cardTitle: string
  energySummary: string
  mealGuidance: string[]
  antiBingeAction: string
  closingNote: string
}

export interface FallbackEntry extends ReadingCompliancePayload {
  variantId: string
  sceneTag: DietSceneTag
  cardId: string
  orientation: DietOrientation
  elementSig: string
  dayStem: string
}

export type DietReadingSource = "fallback" | "llm_guarded"

export interface DietTodayReading {
  date: string
  sceneTag: DietSceneTag
  solarTerm: string
  dayStem: string
  source: DietReadingSource
  variantId: string
  reading: ReadingCompliancePayload
}

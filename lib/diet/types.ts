export const DIET_SCENES = ["daily_anchor", "tea", "meal", "rescue"] as const

export const DIET_WINDOW_SLOTS = ["lunch", "tea", "evening", "ad_hoc"] as const
export const DIET_CHECKIN_ACTIONS = ["kept", "overate", "no_bloating", "skipped"] as const
export const DIET_CHECKIN_SOURCES = ["quick_link", "web_card", "buddy_receipt"] as const

export type DietWindowSlot = (typeof DIET_WINDOW_SLOTS)[number]
export type DietCheckinAction = (typeof DIET_CHECKIN_ACTIONS)[number]
export type DietCheckinSource = (typeof DIET_CHECKIN_SOURCES)[number]

export interface DietCheckinRecord {
  windowSlot: DietWindowSlot
  action: DietCheckinAction
  source: DietCheckinSource
  updatedAt?: string
}

export interface DietRecentCheckinRecord extends DietCheckinRecord {
  date: string
}

export interface DietCheckinMemory {
  windowDays: number
  total: number
  streakDays: number
  actions: Record<DietCheckinAction, number>
}

export const DIET_ELEMENT_BUCKETS = ["wood", "fire", "earth", "metal", "water", "balance"] as const
export type DietElementBucket = (typeof DIET_ELEMENT_BUCKETS)[number]

export const DIET_BUDDY_SCENES = ["hotpot", "milk_tea", "bbq", "light_meal"] as const
export const DIET_BUDDY_MOODS = ["after_work", "hungry", "social", "calm"] as const
export type DietBuddyScene = (typeof DIET_BUDDY_SCENES)[number]
export type DietBuddyMood = (typeof DIET_BUDDY_MOODS)[number]

export interface DietBuddyPayload {
  sessionTitle: string
  roles: {
    host: { label: string; duty: string }
    buddy: { label: string; duty: string }
  }
  sharedPact: string
  wagerHint: string
  closingNote: string
}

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

import type { DietTodayReading } from "./types"

const store: Map<string, DietTodayReading> =
  (globalThis as { __dietReadingCache?: Map<string, DietTodayReading> }).__dietReadingCache ?? new Map()
;(globalThis as { __dietReadingCache?: Map<string, DietTodayReading> }).__dietReadingCache = store

export function readingCacheKey(
  date: string,
  sceneTag: string,
  note: string,
  llm: boolean,
  elementBucket = "balance",
  memoryFingerprint = ""
) {
  return `${date}|${sceneTag}|${note.trim()}|${llm ? "llm" : "fallback"}|${elementBucket}|${memoryFingerprint}`
}

export function getCachedReading(key: string) {
  return store.get(key) ?? null
}

export function setCachedReading(key: string, value: DietTodayReading) {
  store.set(key, value)
}

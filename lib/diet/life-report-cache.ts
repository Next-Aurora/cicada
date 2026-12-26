import type { DietLifeReportResult } from "./life-report"

const store: Map<string, DietLifeReportResult> =
  (globalThis as { __dietLifeReportCache?: Map<string, DietLifeReportResult> }).__dietLifeReportCache ?? new Map()
;(globalThis as { __dietLifeReportCache?: Map<string, DietLifeReportResult> }).__dietLifeReportCache = store

export function lifeReportCacheKey(input: {
  lifePath: number
  locale: string
  timeKnown: boolean
  pillars: string
  llm: boolean
}) {
  return `${input.lifePath}|${input.locale}|${input.timeKnown ? "time" : "frame"}|${input.pillars}|${input.llm ? "llm" : "fallback"}|v2`
}

export function getCachedLifeReport(key: string) {
  return store.get(key) ?? null
}

export function setCachedLifeReport(key: string, value: DietLifeReportResult) {
  store.set(key, value)
}

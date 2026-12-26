import { lifePathFromSolarDate } from "./life-path"
import { type DietLifeReportResult, guardDietLifeReport } from "./life-report"
import { getCachedLifeReport, lifeReportCacheKey, setCachedLifeReport } from "./life-report-cache"
import { dietLifeReportFallback } from "./life-report-fallback"
import { generateLifeReportWithDeepSeek } from "./life-report-llm"
import { isDietLlmRewriteAllowed } from "./observe"
import { resolveDietPillars } from "./pillars"

type Locale = "zh" | "yue" | "en"

export async function serveDietLifeReport(input: {
  solarDate: string
  birthTime?: string
  locale: Locale
}): Promise<DietLifeReportResult | null> {
  const lifePath = lifePathFromSolarDate(input.solarDate)
  const pillars = resolveDietPillars(input.solarDate, input.birthTime ?? "")
  if (!lifePath || !pillars) return null

  const llmEnabled = await isDietLlmRewriteAllowed()
  const cacheKey = lifeReportCacheKey({
    lifePath,
    locale: input.locale,
    timeKnown: pillars.timeKnown,
    pillars: [pillars.year, pillars.month, pillars.day, pillars.hour ?? ""].join(""),
    llm: llmEnabled,
  })
  const cached = getCachedLifeReport(cacheKey)
  if (cached) return cached

  const draft = dietLifeReportFallback(lifePath, input.locale, pillars.timeKnown)
  let report = guardDietLifeReport(draft) ?? draft
  let source: DietLifeReportResult["source"] = "fallback"

  if (llmEnabled) {
    const generated = await generateLifeReportWithDeepSeek({
      locale: input.locale,
      lifePath,
      pillars,
      draft: report,
    })
    if (generated) {
      report = generated
      source = "llm_guarded"
    }
  }

  const result = { lifePath, source, report }
  setCachedLifeReport(cacheKey, result)
  return result
}

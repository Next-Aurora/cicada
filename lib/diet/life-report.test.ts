import { describe, expect, it } from "vitest"

import { DIET_LIFE_PATHS } from "./life-path"
import { flattenDietLifeReport, guardDietLifeReport, isDietLifeReport } from "./life-report"
import { dietLifeReportFallback } from "./life-report-fallback"

describe("diet life report", () => {
  it("builds a guarded fallback report for each locale", () => {
    for (const locale of ["zh", "yue", "en"] as const) {
      const report = dietLifeReportFallback(4, locale, false)
      expect(isDietLifeReport(report)).toBe(true)
      expect(guardDietLifeReport(report)?.frameNote).toContain(locale === "en" ? "framework" : "框架性参考")
      expect(JSON.stringify(report)).not.toMatch(/1994|农历|阳历/)
    }
  })

  it("keeps fallback copy distinct across life paths", () => {
    for (const locale of ["zh", "yue", "en"] as const) {
      const reports = DIET_LIFE_PATHS.map((path) => dietLifeReportFallback(path, locale, false))
      for (const report of reports) {
        expect(isDietLifeReport(report)).toBe(true)
        expect(guardDietLifeReport(report)).not.toBeNull()
      }
      const eight = reports[DIET_LIFE_PATHS.indexOf(8)]
      const eleven = reports[DIET_LIFE_PATHS.indexOf(11)]
      expect(flattenDietLifeReport(eight)).not.toBe(flattenDietLifeReport(eleven))
      expect(eight.tags.growth).not.toEqual(eleven.tags.growth)
      expect(eight.core).not.toEqual(eleven.core)
      expect(eight.env.fit).not.toBe(eleven.env.fit)
      for (const report of reports) {
        expect(report.tags.inner).not.toEqual(report.tags.core)
      }
    }
  })
})

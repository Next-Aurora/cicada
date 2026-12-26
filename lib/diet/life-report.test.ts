import { describe, expect, it } from "vitest"

import { guardDietLifeReport, isDietLifeReport } from "./life-report"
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
})

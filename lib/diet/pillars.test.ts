import { describe, expect, it } from "vitest"

import { resolveDietPillars } from "./pillars"

describe("diet pillars", () => {
  it("builds three pillars without a birth time", () => {
    expect(resolveDietPillars("1994-11-06")).toEqual({
      year: "甲戌",
      month: "甲戌",
      day: "丙申",
      hour: null,
      dayMaster: "丙",
      timeKnown: false,
    })
  })

  it("adds the hour pillar when a birth time is present", () => {
    expect(resolveDietPillars("1994-11-06", "08:30")?.hour).toBe("壬辰")
    expect(resolveDietPillars("1994-11-06", "08:30")?.timeKnown).toBe(true)
  })
})

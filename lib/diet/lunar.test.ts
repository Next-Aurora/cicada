import { describe, expect, it } from "vitest"

import { leapMonthOfLunarYear, lunarToSolarDate, resolveDietBirthFromLunar, solarToLunarDate } from "./lunar"

describe("diet lunar birth", () => {
  it("converts the sample solar birthday back and forth", () => {
    expect(solarToLunarDate("1994-11-06")).toEqual({ year: 1994, month: 10, day: 4, leap: false })
    expect(lunarToSolarDate({ year: 1994, month: 10, day: 4, leap: false })).toBe("1994-11-06")
    expect(resolveDietBirthFromLunar({ year: 1994, month: 10, day: 4, leap: false })?.lunarLabel).toContain("十月")
  })

  it("accepts a real leap month and rejects a missing one", () => {
    expect(leapMonthOfLunarYear(2020)).toBe(4)
    expect(lunarToSolarDate({ year: 2020, month: 4, day: 2, leap: true })).toBe("2020-05-24")
    expect(lunarToSolarDate({ year: 1994, month: 10, day: 4, leap: true })).toBeNull()
  })
})

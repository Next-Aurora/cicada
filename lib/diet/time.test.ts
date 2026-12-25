import { describe, expect, it } from "vitest"

import { resolveDayStem, resolveDietDate, resolveSolarTerm } from "./time"

describe("diet time", () => {
  it("formats the Hong Kong calendar date", () => {
    expect(resolveDietDate(new Date("2026-12-25T04:00:00+08:00"))).toBe("2026-12-25")
  })

  it("uses 丙寅 on the anchor day and advances by one stem", () => {
    expect(resolveDayStem("1984-02-02")).toBe("丙")
    expect(resolveDayStem("1984-02-03")).toBe("丁")
  })

  it("resolves the solar term around the winter solstice", () => {
    expect(resolveSolarTerm("2026-12-21")).toBe("大雪")
    expect(resolveSolarTerm("2026-12-22")).toBe("冬至")
    expect(resolveSolarTerm("2026-12-25")).toBe("冬至")
  })
})

import { describe, expect, it } from "vitest"

import { dietLifePathCard, lifePathFromSolarDate } from "./life-path"

describe("diet life path", () => {
  it("reduces a solar birthday to a life path number", () => {
    expect(lifePathFromSolarDate("1994-11-06")).toBe(4)
    expect(lifePathFromSolarDate("not-a-date")).toBeNull()
  })

  it("keeps master numbers and returns card copy", () => {
    expect(lifePathFromSolarDate("1921-09-29")).toBe(33)
    expect(dietLifePathCard(4, "zh").title).toContain("顺序")
    expect(dietLifePathCard(4, "en").tags.length).toBeGreaterThan(0)
  })
})

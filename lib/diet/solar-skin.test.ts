import { describe, expect, it } from "vitest"

import { dietSolarSeason } from "./solar-skin"
import { SOLAR_TERM_NAMES } from "./time"

describe("diet solar skin", () => {
  it("maps every solar term to a season", () => {
    expect(SOLAR_TERM_NAMES).toHaveLength(24)
    expect(dietSolarSeason("冬至")).toBe("winter")
    expect(dietSolarSeason("立春")).toBe("spring")
    expect(dietSolarSeason("夏至")).toBe("summer")
    expect(dietSolarSeason("秋分")).toBe("autumn")
  })

  it("falls back to winter for an unknown term", () => {
    expect(dietSolarSeason("")).toBe("winter")
  })
})

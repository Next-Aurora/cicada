import { describe, expect, it } from "vitest"

import { elementBucketFromBirthDate, isBirthDate, isBirthTime } from "./elements"
import { pickFallbackEntry } from "./pick"

describe("diet birth profile", () => {
  it("maps a birth date onto a five-element bucket", () => {
    expect(elementBucketFromBirthDate("1984-02-02")).toBe("fire")
    expect(isBirthDate("1984-02-02")).toBe(true)
    expect(isBirthDate("1984-13-01")).toBe(false)
    expect(isBirthTime("08:30")).toBe(true)
    expect(isBirthTime("24:00")).toBe(false)
  })

  it("prefers a matching element card when a profile bucket exists", () => {
    const picked = pickFallbackEntry("2026-12-26", "daily_anchor", "甲", "wood")
    expect(picked.elementSig).toBe("wood")
    expect(picked.sceneTag).toBe("daily_anchor")
  })

  it("keeps unfilled draws on generic cards", () => {
    const picked = pickFallbackEntry("2026-12-26", "daily_anchor", "甲")
    expect(picked.elementSig).toBe("balance")
    expect(picked.variantId).not.toBe("fb_daily_wood_01")
  })
})

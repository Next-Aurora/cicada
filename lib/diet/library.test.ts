import { describe, expect, it } from "vitest"

import { scanReadingPayload } from "./compliance"
import { FALLBACK_LIBRARY, parseFallbackLibrary } from "./library"
import { pickFallbackEntry } from "./pick"
import { DIET_SCENES } from "./types"
import invalid from "../../data/diet/__fixtures__/sample-invalid.json"

describe("diet fallback library", () => {
  it("loads a compliant library with every scene covered", () => {
    expect(FALLBACK_LIBRARY.length).toBeGreaterThanOrEqual(8)
    for (const scene of DIET_SCENES) {
      expect(FALLBACK_LIBRARY.some((entry) => entry.sceneTag === scene)).toBe(true)
    }
    for (const entry of FALLBACK_LIBRARY) {
      expect(scanReadingPayload(entry).passed).toBe(true)
    }
  })

  it("rejects the invalid fixture", () => {
    expect(() => parseFallbackLibrary(invalid)).toThrow(/compliance|invalid/)
  })

  it("picks a stable card for the same date and scene", () => {
    const first = pickFallbackEntry("2026-12-25", "tea", "丙")
    const second = pickFallbackEntry("2026-12-25", "tea", "丙")
    expect(first.variantId).toBe(second.variantId)
    expect(first.sceneTag).toBe("tea")
  })
})

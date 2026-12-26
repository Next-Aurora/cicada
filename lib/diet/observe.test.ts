import { describe, expect, it } from "vitest"

import { shouldTightenDietLlm } from "./observe"

describe("diet observe tighten", () => {
  it("does not tighten before the sample window is full", () => {
    expect(shouldTightenDietLlm({ sampleCount: 8, fallbackRatio: 1, p95Ms: 9000, minSamples: 20 })).toBe(false)
  })

  it("tightens when fallback ratio is too high", () => {
    expect(
      shouldTightenDietLlm({ sampleCount: 20, fallbackRatio: 0.85, p95Ms: 1200, minSamples: 20, ratioLimit: 0.8 })
    ).toBe(true)
  })

  it("tightens when generation is too slow", () => {
    expect(
      shouldTightenDietLlm({ sampleCount: 20, fallbackRatio: 0.2, p95Ms: 6500, minSamples: 20, slowMs: 6000 })
    ).toBe(true)
  })

  it("stays open when fallback and latency are both healthy", () => {
    expect(shouldTightenDietLlm({ sampleCount: 24, fallbackRatio: 0.3, p95Ms: 1800, minSamples: 20 })).toBe(false)
  })
})

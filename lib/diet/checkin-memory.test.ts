import { describe, expect, it } from "vitest"

import { readingCacheKey } from "./cache"
import { dietCheckinMemoryFingerprint, summarizeDietCheckinMemory } from "./checkin-memory"

describe("diet check-in memory", () => {
  it("returns null when there are no recent check-ins", () => {
    expect(summarizeDietCheckinMemory([], "2026-12-26")).toBeNull()
  })

  it("counts actions and a streak ending today", () => {
    const memory = summarizeDietCheckinMemory(
      [
        { date: "2026-12-25", windowSlot: "lunch", action: "kept", source: "web_card" },
        { date: "2026-12-26", windowSlot: "tea", action: "overate", source: "web_card" },
        { date: "2026-12-26", windowSlot: "evening", action: "kept", source: "quick_link" },
      ],
      "2026-12-26"
    )
    expect(memory).toEqual({
      windowDays: 7,
      total: 3,
      streakDays: 2,
      actions: { kept: 2, overate: 1, no_bloating: 0, skipped: 0 },
    })
  })

  it("keeps yesterday's streak when today is still empty", () => {
    const memory = summarizeDietCheckinMemory(
      [{ date: "2026-12-25", windowSlot: "lunch", action: "skipped", source: "web_card" }],
      "2026-12-26"
    )
    expect(memory?.streakDays).toBe(1)
  })

  it("changes the reading cache key when the memory fingerprint changes", () => {
    const first = summarizeDietCheckinMemory(
      [{ date: "2026-12-26", windowSlot: "lunch", action: "kept", source: "web_card" }],
      "2026-12-26"
    )
    const second = summarizeDietCheckinMemory(
      [{ date: "2026-12-26", windowSlot: "lunch", action: "overate", source: "web_card" }],
      "2026-12-26"
    )
    expect(readingCacheKey("2026-12-26", "tea", "", true, "fire", dietCheckinMemoryFingerprint(first))).not.toBe(
      readingCacheKey("2026-12-26", "tea", "", true, "fire", dietCheckinMemoryFingerprint(second))
    )
  })
})

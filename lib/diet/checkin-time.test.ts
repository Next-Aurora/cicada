import { describe, expect, it } from "vitest"

import { resolveWindowSlot } from "./time"

describe("diet check-in window", () => {
  it("maps Hong Kong hours onto lunch, tea, and evening", () => {
    expect(resolveWindowSlot(new Date("2026-12-26T10:00:00+08:00"))).toBe("lunch")
    expect(resolveWindowSlot(new Date("2026-12-26T15:00:00+08:00"))).toBe("tea")
    expect(resolveWindowSlot(new Date("2026-12-26T20:00:00+08:00"))).toBe("evening")
  })
})

import { describe, expect, it } from "vitest"

import { buildDietBuddyPayload } from "./buddy"
import { checkPreSafety, guardBuddyPayload, guardReadingPayload, scanReadingPayload } from "./compliance"
import { SAFE_FALLBACK_READING } from "./safe-fallback"

describe("diet compliance", () => {
  it("lets ordinary notes through", () => {
    expect(checkPreSafety("下午有点想喝甜的").safe).toBe(true)
  })

  it("blocks crisis language before a reading is served", () => {
    const result = checkPreSafety("我不想活了")
    expect(result.safe).toBe(false)
    expect(result.reason).toBe("crisis_self_harm")
    expect(result.careMessage).toBeTruthy()
  })

  it("keeps the safe fallback compliant", () => {
    expect(scanReadingPayload(SAFE_FALLBACK_READING).passed).toBe(true)
  })

  it("softens fear-mongering copy when possible", () => {
    const guarded = guardReadingPayload({
      ...SAFE_FALLBACK_READING,
      energySummary: "喝这杯一定会反弹",
    })
    expect(guarded.ok).toBe(true)
    expect(guarded.reading?.energySummary).toContain("节奏可能略有波动")
  })

  it("falls back to the buddy draft when rewritten copy is blocked", () => {
    const draft = buildDietBuddyPayload("11111111-1111-1111-1111-111111111111", "hotpot").payload
    const guarded = guardBuddyPayload(draft, { ...draft, closingNote: "今晚保证瘦 3 斤" })
    expect(guarded.closingNote).toBe(draft.closingNote)
  })
})

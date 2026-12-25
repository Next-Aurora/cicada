import { describe, expect, it } from "vitest"

import { signActionToken, verifyActionToken } from "./action-token"

describe("diet action token", () => {
  it("round-trips a signed check-in token", () => {
    const token = signActionToken({
      userToken: "g_abc",
      date: "2026-12-26",
      slot: "tea",
    })
    expect(token).toBeTruthy()
    const verified = verifyActionToken(token ?? "")
    expect(verified.ok).toBe(true)
    if (verified.ok) {
      expect(verified.payload.userToken).toBe("g_abc")
      expect(verified.payload.slot).toBe("tea")
    }
  })

  it("rejects a tampered token", () => {
    const token = signActionToken({
      userToken: "g_abc",
      date: "2026-12-26",
      slot: "lunch",
    })
    const verified = verifyActionToken(`${token}x`)
    expect(verified.ok).toBe(false)
  })
})

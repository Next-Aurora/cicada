import { describe, expect, it } from "vitest"

import {
  buildDietBuddyPayload,
  hashDietBuddyVisitorKey,
  isDietBuddyCode,
  parseDietBuddyPayload,
  signDietBuddyClaim,
  verifyDietBuddyClaim,
} from "./buddy"

describe("diet buddy helpers", () => {
  it("accepts invite codes from the safe alphabet", () => {
    expect(isDietBuddyCode("ABCD2345")).toBe(true)
    expect(isDietBuddyCode("abcd2345")).toBe(true)
    expect(isDietBuddyCode("O0O0O0O0")).toBe(false)
  })

  it("builds a stable payload for the same session and scene", () => {
    const first = buildDietBuddyPayload("11111111-1111-1111-1111-111111111111", "hotpot")
    const second = buildDietBuddyPayload("11111111-1111-1111-1111-111111111111", "hotpot")
    expect(first.seed).toBe(second.seed)
    expect(first.payload.sessionTitle).toBe(second.payload.sessionTitle)
  })

  it("verifies a buddy claim cookie", () => {
    const sessionId = "11111111-1111-1111-1111-111111111111"
    const cookie = signDietBuddyClaim(sessionId)
    expect(cookie).toBeTruthy()
    expect(verifyDietBuddyClaim(cookie ?? "", sessionId)).toBe(true)
    expect(verifyDietBuddyClaim(cookie ?? "", "22222222-2222-2222-2222-222222222222")).toBe(false)
  })

  it("hashes a visitor key independently of invite codes", () => {
    expect(hashDietBuddyVisitorKey("u_abc")).toBe(hashDietBuddyVisitorKey("u_abc"))
    expect(hashDietBuddyVisitorKey("u_abc")).not.toBe(hashDietBuddyVisitorKey("u_def"))
  })

  it("parses a stored buddy payload", () => {
    const built = buildDietBuddyPayload("11111111-1111-1111-1111-111111111111", "hotpot")
    expect(parseDietBuddyPayload(JSON.stringify(built.payload))?.sessionTitle).toBe(built.payload.sessionTitle)
    expect(parseDietBuddyPayload("{")).toBeNull()
  })
})

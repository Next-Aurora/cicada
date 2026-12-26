import { describe, expect, it } from "vitest"

import { isDietSkinPath } from "./skin"

describe("isDietSkinPath", () => {
  it("skins local diet routes on the main host", () => {
    expect(isDietSkinPath("/diet", "localhost")).toBe(true)
    expect(isDietSkinPath("/diet/buddy/ABCD1234", "localhost")).toBe(true)
    expect(isDietSkinPath("/", "localhost")).toBe(false)
    expect(isDietSkinPath("/login", "localhost")).toBe(false)
  })

  it("skins rewritten diet host pages and leaves login on the main skin", () => {
    expect(isDietSkinPath("/", "diet.localhost")).toBe(true)
    expect(isDietSkinPath("/buddy/ABCD1234", "diet.localhost")).toBe(true)
    expect(isDietSkinPath("/s/shareid", "diet.localhost")).toBe(true)
    expect(isDietSkinPath("/checkin/quick", "diet.localhost")).toBe(true)
    expect(isDietSkinPath("/login", "diet.localhost")).toBe(false)
  })
})

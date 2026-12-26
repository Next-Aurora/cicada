import { describe, expect, it } from "vitest"

import { isDietShareId, sanitizeShareReading } from "./share"

describe("diet share helpers", () => {
  it("accepts 12-character share ids from the safe alphabet", () => {
    expect(isDietShareId("Abcd2345EFgh")).toBe(true)
    expect(isDietShareId("SHORT")).toBe(false)
    expect(isDietShareId("OOOOOOOOOOOO")).toBe(false)
  })

  it("keeps compliant readings and rejects blocked copy", () => {
    const safe = sanitizeShareReading({
      cardTitle: "节制 · 安稳护身签",
      energySummary: "把注意力放回当下的温热与饱腹感，节奏缓一点也没关系。",
      mealGuidance: ["先喝一小杯温水", "保留喜欢的风味", "不以单餐波动定义整天"],
      antiBingeAction: "做 3 次缓慢深呼吸。",
      closingNote: "温和对待身体，才走得远。",
    })
    expect(safe?.cardTitle).toBe("节制 · 安稳护身签")
    expect(
      sanitizeShareReading({
        cardTitle: "保证瘦10斤",
        energySummary: "医学级减重，根治肥胖。",
        mealGuidance: ["只喝水", "零碳水", "一粒米不吃"],
        antiBingeAction: "催吐。",
        closingNote: "稳掉秤。",
      })
    ).toBeNull()
  })
})

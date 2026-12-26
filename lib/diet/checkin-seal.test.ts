import { describe, expect, it } from "vitest"

import { dietCheckinSeal } from "./checkin-seal"

describe("diet check-in seal", () => {
  it("hides the seal until there is a streak", () => {
    expect(dietCheckinSeal(0)).toBeNull()
  })

  it("upgrades the seal at three and seven days", () => {
    expect(dietCheckinSeal(1)).toBe("today")
    expect(dietCheckinSeal(2)).toBe("today")
    expect(dietCheckinSeal(3)).toBe("three")
    expect(dietCheckinSeal(6)).toBe("three")
    expect(dietCheckinSeal(7)).toBe("seven")
  })
})

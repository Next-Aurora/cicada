import { describe, expect, it } from "vitest"

import { decryptDietProfile, encryptDietProfile } from "./profile-crypto"

describe("diet profile crypto", () => {
  it("round-trips encrypted birth details", () => {
    const encrypted = encryptDietProfile({
      birthDate: "1990-05-12",
      birthTime: "08:30",
      timeZone: "Asia/Hong_Kong",
    })
    const plain = decryptDietProfile(encrypted)
    expect(plain?.birthDate).toBe("1990-05-12")
    expect(plain?.birthTime).toBe("08:30")
  })
})

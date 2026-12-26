import crypto from "node:crypto"

export interface DietProfilePlaintext {
  birthDate: string
  birthTime?: string
  timeZone: string
}

function profileSecret() {
  return process.env.DESTINY_PROFILE_KEY?.trim() || (process.env.NODE_ENV === "production" ? "" : "dev_destiny_profile_key")
}

export function canUseDietProfileCrypto() {
  return Boolean(profileSecret())
}

function profileKey() {
  const secret = profileSecret()
  if (!secret) throw new Error("DESTINY_PROFILE_KEY is required")
  return crypto.createHash("sha256").update(secret).digest()
}

export function encryptDietProfile(plain: DietProfilePlaintext) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv("aes-256-gcm", profileKey(), iv)
  const blob = Buffer.concat([cipher.update(JSON.stringify(plain), "utf8"), cipher.final()])
  return {
    keyVersion: "v1",
    cipherBlob: blob.toString("base64"),
    cipherIv: iv.toString("base64"),
    cipherTag: cipher.getAuthTag().toString("base64"),
  }
}

export function decryptDietProfile(input: { cipherBlob: string; cipherIv: string; cipherTag: string }): DietProfilePlaintext | null {
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", profileKey(), Buffer.from(input.cipherIv, "base64"))
    decipher.setAuthTag(Buffer.from(input.cipherTag, "base64"))
    const text = Buffer.concat([decipher.update(Buffer.from(input.cipherBlob, "base64")), decipher.final()]).toString("utf8")
    const parsed = JSON.parse(text) as DietProfilePlaintext
    if (typeof parsed.birthDate !== "string") return null
    return {
      birthDate: parsed.birthDate,
      birthTime: typeof parsed.birthTime === "string" ? parsed.birthTime : undefined,
      timeZone: typeof parsed.timeZone === "string" ? parsed.timeZone : "Asia/Hong_Kong",
    }
  } catch {
    return null
  }
}

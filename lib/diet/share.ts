import crypto from "node:crypto"

import { isReadingCompliancePayload, scanReadingPayload } from "./compliance"
import { isDietSceneTag } from "./time"
import type { DietSceneTag, ReadingCompliancePayload } from "./types"

const SHARE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz"

function shareSecret() {
  return process.env.DESTINY_USER_TOKEN_SALT?.trim() || (process.env.NODE_ENV === "production" ? "" : "dev_user_token_salt")
}

export function isDietShareId(value: unknown): value is string {
  return typeof value === "string" && value.length === 12 && value.split("").every((ch) => SHARE_ALPHABET.includes(ch))
}

export function normalizeDietShareId(value: string) {
  const id = value.trim()
  return isDietShareId(id) ? id : null
}

export function dietSharePath(shareId: string, onDietHost: boolean) {
  return onDietHost ? `/s/${shareId}` : `/diet/s/${shareId}`
}

export function dietShareUrl(shareId: string, requestHost: string | null) {
  const originHost = requestHost?.split(":")[0]?.toLowerCase() ?? ""
  const onDietHost = originHost === "diet.localhost" || originHost.startsWith("diet.")
  return dietSharePath(shareId, onDietHost)
}

export function hashDietRateKey(kind: string, raw: string) {
  const secret = shareSecret()
  if (!secret) throw new Error("DESTINY_USER_TOKEN_SALT is required")
  return `${kind}_${crypto.createHmac("sha256", secret).update(raw).digest("hex").slice(0, 40)}`
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown"
}

function clip(value: string, max: number) {
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max)
}

export function sanitizeShareReading(value: unknown): ReadingCompliancePayload | null {
  if (!isReadingCompliancePayload(value)) return null
  const mealGuidance = value.mealGuidance.map((line) => clip(line, 64)).filter(Boolean).slice(0, 3)
  if (mealGuidance.length === 0) return null
  const reading = {
    cardTitle: clip(value.cardTitle, 42),
    energySummary: clip(value.energySummary, 130),
    mealGuidance,
    antiBingeAction: clip(value.antiBingeAction, 90),
    closingNote: clip(value.closingNote, 64),
  }
  if (!isReadingCompliancePayload(reading) || !scanReadingPayload(reading).passed) return null
  return reading
}

export function parseSharePayload(value: unknown): ReadingCompliancePayload | null {
  if (typeof value !== "string" || !value) return null
  try {
    return sanitizeShareReading(JSON.parse(value) as unknown)
  } catch {
    return null
  }
}

export function isShareSceneTag(value: unknown): value is DietSceneTag {
  return isDietSceneTag(value)
}

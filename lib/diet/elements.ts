import { resolveDayStem } from "./time"
import type { DietElementBucket } from "./types"

const STEM_BUCKET: Record<string, DietElementBucket> = {
  甲: "wood",
  乙: "wood",
  丙: "fire",
  丁: "fire",
  戊: "earth",
  己: "earth",
  庚: "metal",
  辛: "metal",
  壬: "water",
  癸: "water",
}

export function isDietElementBucket(value: unknown): value is DietElementBucket {
  return value === "wood" || value === "fire" || value === "earth" || value === "metal" || value === "water" || value === "balance"
}

export function elementBucketFromBirthDate(birthDate: string): DietElementBucket {
  return STEM_BUCKET[resolveDayStem(birthDate)] ?? "balance"
}

export function isBirthDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year = 0, month = 0, day = 0] = value.split("-").map(Number)
  if (year < 1920 || month < 1 || month > 12 || day < 1 || day > 31) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false
  return value <= new Date().toISOString().slice(0, 10)
}

export function isBirthTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

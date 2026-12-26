import { isBirthDate, isBirthTime } from "./elements"
import { type DietLifePathNumber, lifePathFromSolarDate } from "./life-path"
import type { DietLunarDate } from "./lunar"

export const DIET_BIRTH_STORE_KEY = "diet-birth"

export type DietBirthRecord = {
  solarDate: string
  lunar: DietLunarDate
  lunarLabel: string
  birthTime: string
  lifePath: DietLifePathNumber
}

export function isDietBirthRecord(value: unknown): value is DietBirthRecord {
  if (!value || typeof value !== "object") return false
  const record = value as DietBirthRecord
  return (
    isBirthDate(record.solarDate) &&
    typeof record.lunarLabel === "string" &&
    typeof record.birthTime === "string" &&
    (record.birthTime === "" || isBirthTime(record.birthTime)) &&
    lifePathFromSolarDate(record.solarDate) === record.lifePath &&
    Boolean(record.lunar) &&
    typeof record.lunar.year === "number"
  )
}

export function readDietBirthStore(): DietBirthRecord | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(DIET_BIRTH_STORE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isDietBirthRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeDietBirthStore(record: DietBirthRecord) {
  window.localStorage.setItem(DIET_BIRTH_STORE_KEY, JSON.stringify(record))
}

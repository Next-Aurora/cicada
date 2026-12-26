import { Lunar, LunarMonth, Solar } from "lunar-javascript"

import { isBirthDate } from "./elements"

export type DietLunarDate = {
  year: number
  month: number
  day: number
  leap: boolean
}

export type DietBirthResolved = {
  solarDate: string
  lunar: DietLunarDate
  lunarLabel: string
}

const LUNAR_YEAR_MIN = 1920

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value)
}

export function leapMonthOfLunarYear(year: number): number {
  if (!isInt(year) || year < LUNAR_YEAR_MIN) return 0
  for (let month = 1; month <= 12; month += 1) {
    try {
      const lunarMonth = LunarMonth.fromYm(year, -month)
      if (lunarMonth && lunarMonth.getDayCount() > 0) return month
    } catch {
      // This year has no leap in that slot.
    }
  }
  return 0
}

export function lunarMonthDayCount(year: number, month: number, leap = false): number {
  if (!isInt(year) || !isInt(month) || year < LUNAR_YEAR_MIN || month < 1 || month > 12) return 0
  try {
    const lunarMonth = LunarMonth.fromYm(year, leap ? -month : month)
    const dayCount = lunarMonth?.getDayCount()
    return typeof dayCount === "number" && dayCount > 0 ? dayCount : 0
  } catch {
    return 0
  }
}

export function isDietLunarDate(value: unknown): value is DietLunarDate {
  if (!value || typeof value !== "object") return false
  const input = value as DietLunarDate
  if (!isInt(input.year) || !isInt(input.month) || !isInt(input.day) || typeof input.leap !== "boolean") return false
  const dayCount = lunarMonthDayCount(input.year, input.month, input.leap)
  return dayCount > 0 && input.day >= 1 && input.day <= dayCount
}

function pad(value: number) {
  return String(value).padStart(2, "0")
}

export function lunarToSolarDate(lunar: DietLunarDate): string | null {
  if (!isDietLunarDate(lunar)) return null
  try {
    const solar = Lunar.fromYmd(lunar.year, lunar.leap ? -lunar.month : lunar.month, lunar.day).getSolar()
    const solarDate = `${solar.getYear()}-${pad(solar.getMonth())}-${pad(solar.getDay())}`
    return isBirthDate(solarDate) ? solarDate : null
  } catch {
    return null
  }
}

export function solarToLunarDate(solarDate: string): DietLunarDate | null {
  if (!isBirthDate(solarDate)) return null
  const [year = 0, month = 0, day = 0] = solarDate.split("-").map(Number)
  try {
    const lunar = Solar.fromYmd(year, month, day).getLunar()
    const rawMonth = lunar.getMonth()
    return {
      year: lunar.getYear(),
      month: Math.abs(rawMonth),
      day: lunar.getDay(),
      leap: rawMonth < 0,
    }
  } catch {
    return null
  }
}

export function lunarLabel(lunar: DietLunarDate): string {
  if (!isDietLunarDate(lunar)) return ""
  try {
    return Lunar.fromYmd(lunar.year, lunar.leap ? -lunar.month : lunar.month, lunar.day).toString()
  } catch {
    return ""
  }
}

export function resolveDietBirthFromLunar(value: unknown): DietBirthResolved | null {
  if (!isDietLunarDate(value)) return null
  const solarDate = lunarToSolarDate(value)
  if (!solarDate) return null
  return { solarDate, lunar: value, lunarLabel: lunarLabel(value) }
}

export function resolveDietBirthFromSolar(solarDate: string): DietBirthResolved | null {
  const lunar = solarToLunarDate(solarDate)
  if (!lunar) return null
  return { solarDate, lunar, lunarLabel: lunarLabel(lunar) }
}

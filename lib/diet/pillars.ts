import { Solar } from "lunar-javascript"

import { isBirthDate, isBirthTime } from "./elements"

export type DietPillars = {
  year: string
  month: string
  day: string
  hour: string | null
  dayMaster: string
  timeKnown: boolean
}

export function resolveDietPillars(solarDate: string, birthTime = ""): DietPillars | null {
  if (!isBirthDate(solarDate)) return null
  const [year = 0, month = 0, day = 0] = solarDate.split("-").map(Number)
  const timeKnown = Boolean(birthTime) && isBirthTime(birthTime)
  try {
    const lunar = timeKnown
      ? Solar.fromYmdHms(year, month, day, Number(birthTime.slice(0, 2)), Number(birthTime.slice(3, 5)), 0).getLunar()
      : Solar.fromYmd(year, month, day).getLunar()
    const dayPillar = lunar.getDayInGanZhi()
    return {
      year: lunar.getYearInGanZhi(),
      month: lunar.getMonthInGanZhi(),
      day: dayPillar,
      hour: timeKnown ? lunar.getTimeInGanZhi() : null,
      dayMaster: lunar.getDayGan() || dayPillar.slice(0, 1),
      timeKnown,
    }
  } catch {
    return null
  }
}

import { type DietSolarTerm, isDietSolarTerm } from "./time"

export type DietSolarSeason = "spring" | "summer" | "autumn" | "winter"

const SEASON_BY_TERM: Record<DietSolarTerm, DietSolarSeason> = {
  立春: "spring",
  雨水: "spring",
  惊蛰: "spring",
  春分: "spring",
  清明: "spring",
  谷雨: "spring",
  立夏: "summer",
  小满: "summer",
  芒种: "summer",
  夏至: "summer",
  小暑: "summer",
  大暑: "summer",
  立秋: "autumn",
  处暑: "autumn",
  白露: "autumn",
  秋分: "autumn",
  寒露: "autumn",
  霜降: "autumn",
  立冬: "winter",
  小雪: "winter",
  大雪: "winter",
  冬至: "winter",
  小寒: "winter",
  大寒: "winter",
}

export function dietSolarSeason(term: string): DietSolarSeason {
  return isDietSolarTerm(term) ? SEASON_BY_TERM[term] : "winter"
}

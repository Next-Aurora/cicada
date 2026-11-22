import type { ScheduleEntry } from "./types"

export const WEEKDAY_LABELS = ["日", "一", "二", "三", "四", "五", "六"] as const

export function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function todayKey() {
  return dateKey(new Date())
}

export function parseDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number)
  if (!year || !month || !day) return new Date()
  return new Date(year, month - 1, day)
}

export function addDays(date: Date, days: number) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + days)
  return next
}

export function addDaysKey(key: string, days: number) {
  return dateKey(addDays(parseDateKey(key), days))
}

export function startOfWeek(date: Date, weekStartsOn = 1) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diff = (copy.getDay() - weekStartsOn + 7) % 7
  return addDays(copy, -diff)
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

/** 返回 6x7 的月历网格（周一开头）。 */
export function monthGrid(monthDate: Date) {
  const first = startOfMonth(monthDate)
  const gridStart = startOfWeek(first, 1)
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index))
}

export function weekdayOf(key: string) {
  return parseDateKey(key).getDay()
}

export function formatDate(key: string, options?: { withWeekday?: boolean; short?: boolean }) {
  const date = parseDateKey(key)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const base = options?.short ? `${month}/${day}` : `${month}月${day}日`
  return options?.withWeekday ? `${base} 周${WEEKDAY_LABELS[date.getDay()]}` : base
}

export function formatDateTime(value: number) {
  const date = new Date(value)
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  return `${date.getMonth() + 1}月${date.getDate()}日 ${hours}:${minutes}`
}

export function formatDuration(ms: number) {
  if (!Number.isFinite(ms) || ms <= 0) return "0 分钟"
  const minutes = Math.round(ms / 60000)
  if (minutes < 60) return `${Math.max(1, minutes)} 分钟`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} 小时 ${rest} 分钟` : `${hours} 小时`
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export function isToday(key: string) {
  return key === todayKey()
}

export function isDateInMonth(key: string, monthDate: Date) {
  const date = parseDateKey(key)
  return date.getFullYear() === monthDate.getFullYear() && date.getMonth() === monthDate.getMonth()
}

export function scheduleOccursOn(schedule: ScheduleEntry, key: string) {
  if (key < schedule.startDate) return false
  if (schedule.endDate && key > schedule.endDate) return false
  if (schedule.repeat === "none") return key === schedule.startDate
  return schedule.weekdays.includes(weekdayOf(key))
}

export function occurrencesForDate(schedules: ScheduleEntry[], key: string) {
  return schedules.filter((schedule) => scheduleOccursOn(schedule, key))
}

export function rangeKeys(from: Date, to: Date) {
  const keys: string[] = []
  let cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate())
  while (cursor <= end) {
    keys.push(dateKey(cursor))
    cursor = addDays(cursor, 1)
  }
  return keys
}

export function startOfWeekKey(key: string) {
  return dateKey(startOfWeek(parseDateKey(key), 1))
}

export function lastNDays(n: number, from = new Date()) {
  return Array.from({ length: n }, (_, index) => dateKey(addDays(from, index - n + 1)))
}

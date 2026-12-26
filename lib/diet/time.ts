const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const

export const SOLAR_TERM_NAMES = [
  "小寒",
  "大寒",
  "立春",
  "雨水",
  "惊蛰",
  "春分",
  "清明",
  "谷雨",
  "立夏",
  "小满",
  "芒种",
  "夏至",
  "小暑",
  "大暑",
  "立秋",
  "处暑",
  "白露",
  "秋分",
  "寒露",
  "霜降",
  "立冬",
  "小雪",
  "大雪",
  "冬至",
] as const

export type DietSolarTerm = (typeof SOLAR_TERM_NAMES)[number]

const SOLAR_TERMS: Array<{ month: number; day: number; name: DietSolarTerm }> = [
  { month: 1, day: 5, name: "小寒" },
  { month: 1, day: 20, name: "大寒" },
  { month: 2, day: 4, name: "立春" },
  { month: 2, day: 19, name: "雨水" },
  { month: 3, day: 6, name: "惊蛰" },
  { month: 3, day: 21, name: "春分" },
  { month: 4, day: 5, name: "清明" },
  { month: 4, day: 20, name: "谷雨" },
  { month: 5, day: 6, name: "立夏" },
  { month: 5, day: 21, name: "小满" },
  { month: 6, day: 6, name: "芒种" },
  { month: 6, day: 21, name: "夏至" },
  { month: 7, day: 7, name: "小暑" },
  { month: 7, day: 23, name: "大暑" },
  { month: 8, day: 8, name: "立秋" },
  { month: 8, day: 23, name: "处暑" },
  { month: 9, day: 8, name: "白露" },
  { month: 9, day: 23, name: "秋分" },
  { month: 10, day: 8, name: "寒露" },
  { month: 10, day: 23, name: "霜降" },
  { month: 11, day: 7, name: "立冬" },
  { month: 11, day: 22, name: "小雪" },
  { month: 12, day: 7, name: "大雪" },
  { month: 12, day: 22, name: "冬至" },
]

export function resolveDietDate(date: Date = new Date(), timeZone = "Asia/Hong_Kong"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

function utcDayNumber(dateText: string) {
  const [year = 1970, month = 1, day = 1] = dateText.split("-").map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000)
}

/** 以 1984-02-02 丙寅日为锚点，按公历日期推日干。 */
export function resolveDayStem(dateText: string) {
  const anchor = utcDayNumber("1984-02-02")
  const offset = utcDayNumber(dateText) - anchor
  const index = (((offset + 2) % 10) + 10) % 10
  return STEMS[index] ?? "甲"
}

export function isDietSolarTerm(value: unknown): value is DietSolarTerm {
  return typeof value === "string" && (SOLAR_TERM_NAMES as readonly string[]).includes(value)
}

export function resolveSolarTerm(dateText: string): DietSolarTerm {
  const [, month = 1, day = 1] = dateText.split("-").map(Number)
  let current: DietSolarTerm = SOLAR_TERMS[SOLAR_TERMS.length - 1]?.name ?? "冬至"
  for (const term of SOLAR_TERMS) {
    if (month > term.month || (month === term.month && day >= term.day)) {
      current = term.name
    }
  }
  return current
}

export function isDietSceneTag(value: unknown): value is import("./types").DietSceneTag {
  return value === "daily_anchor" || value === "tea" || value === "meal" || value === "rescue"
}

export function isDietWindowSlot(value: unknown): value is import("./types").DietWindowSlot {
  return value === "lunch" || value === "tea" || value === "evening" || value === "ad_hoc"
}

export function isDietCheckinAction(value: unknown): value is import("./types").DietCheckinAction {
  return value === "kept" || value === "overate" || value === "no_bloating" || value === "skipped"
}

export function resolveHongKongHour(date: Date = new Date(), timeZone = "Asia/Hong_Kong") {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(date)
  return Number(hour)
}

export function resolveWindowSlot(
  date: Date = new Date(),
  timeZone = "Asia/Hong_Kong"
): import("./types").DietWindowSlot {
  const hour = resolveHongKongHour(date, timeZone)
  if (hour >= 5 && hour < 14) return "lunch"
  if (hour >= 14 && hour < 17) return "tea"
  return "evening"
}

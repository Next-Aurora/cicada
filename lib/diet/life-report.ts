import { scanComplianceText } from "./compliance"
import type { DietLifePathNumber } from "./life-path"

export type DietLifeReport = {
  title: string
  typeLine: string
  motto: string
  frameNote: string
  tags: {
    core: string[]
    growth: string[]
    inner: string[]
    env: string[]
  }
  core: string[]
  gift: {
    sub: string
    lines: string[]
  }
  watch: {
    sub: string
    lines: string[]
    adjusts: string[]
  }
  inner: {
    sub: string
    lines: string[]
  }
  env: {
    fit: string
    unfit: string
  }
  closing: string
}

export type DietLifeReportResult = {
  lifePath: DietLifePathNumber
  source: "llm_guarded" | "fallback"
  report: DietLifeReport
}

function asText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : ""
}

function asLines(value: unknown, min: number, maxItems: number, maxLen: number) {
  if (!Array.isArray(value)) return null
  const lines = value
    .map((item) => asText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems)
  return lines.length >= min ? lines : null
}

export function isDietLifeReport(value: unknown): value is DietLifeReport {
  if (!value || typeof value !== "object") return false
  const report = value as DietLifeReport
  return Boolean(
    asText(report.title, 40) &&
    asText(report.typeLine, 80) &&
    asText(report.motto, 80) &&
    asText(report.frameNote, 48) &&
    asLines(report.tags?.core, 3, 6, 24) &&
    asLines(report.tags?.growth, 3, 6, 24) &&
    asLines(report.tags?.inner, 3, 6, 24) &&
    asLines(report.tags?.env, 3, 6, 24) &&
    asLines(report.core, 2, 3, 80) &&
    asText(report.gift?.sub, 80) &&
    asLines(report.gift?.lines, 3, 5, 120) &&
    asText(report.watch?.sub, 80) &&
    asLines(report.watch?.lines, 3, 5, 120) &&
    asLines(report.watch?.adjusts, 2, 3, 80) &&
    asText(report.inner?.sub, 80) &&
    asLines(report.inner?.lines, 2, 4, 120) &&
    asText(report.env?.fit, 120) &&
    asText(report.env?.unfit, 120) &&
    asText(report.closing, 80)
  )
}

export function clipDietLifeReport(value: Partial<DietLifeReport> | null | undefined): DietLifeReport {
  return {
    title: asText(value?.title, 40),
    typeLine: asText(value?.typeLine, 80),
    motto: asText(value?.motto, 80),
    frameNote: asText(value?.frameNote, 48),
    tags: {
      core: asLines(value?.tags?.core, 3, 6, 24) ?? [],
      growth: asLines(value?.tags?.growth, 3, 6, 24) ?? [],
      inner: asLines(value?.tags?.inner, 3, 6, 24) ?? [],
      env: asLines(value?.tags?.env, 3, 6, 24) ?? [],
    },
    core: asLines(value?.core, 2, 3, 80) ?? [],
    gift: {
      sub: asText(value?.gift?.sub, 80),
      lines: asLines(value?.gift?.lines, 3, 5, 120) ?? [],
    },
    watch: {
      sub: asText(value?.watch?.sub, 80),
      lines: asLines(value?.watch?.lines, 3, 5, 120) ?? [],
      adjusts: asLines(value?.watch?.adjusts, 2, 3, 80) ?? [],
    },
    inner: {
      sub: asText(value?.inner?.sub, 80),
      lines: asLines(value?.inner?.lines, 2, 4, 120) ?? [],
    },
    env: {
      fit: asText(value?.env?.fit, 120),
      unfit: asText(value?.env?.unfit, 120),
    },
    closing: asText(value?.closing, 80),
  }
}

export function flattenDietLifeReport(report: DietLifeReport) {
  return [
    report.title,
    report.typeLine,
    report.motto,
    report.frameNote,
    ...report.tags.core,
    ...report.tags.growth,
    ...report.tags.inner,
    ...report.tags.env,
    ...report.core,
    report.gift.sub,
    ...report.gift.lines,
    report.watch.sub,
    ...report.watch.lines,
    ...report.watch.adjusts,
    report.inner.sub,
    ...report.inner.lines,
    report.env.fit,
    report.env.unfit,
    report.closing,
  ].join("\n")
}

const LEAK_PATTERNS = [
  /\d{4}-\d{2}-\d{2}/,
  /\d{4}\.\d{1,2}\.\d{1,2}/,
  /农历/,
  /阳历/,
  /八字/,
  /塔罗/,
  /日主/,
  /大阿卡纳/,
  /根据某/,
  /抽牌/,
]

export function guardDietLifeReport(report: DietLifeReport): DietLifeReport | null {
  if (!isDietLifeReport(report)) return null
  const clipped = clipDietLifeReport(report)
  const text = flattenDietLifeReport(clipped)
  if (LEAK_PATTERNS.some((pattern) => pattern.test(text))) return null
  const scan = scanComplianceText(text)
  return scan.severity === "block" ? null : clipped
}

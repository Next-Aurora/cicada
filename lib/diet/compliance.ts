import type { DietBuddyPayload, ReadingCompliancePayload } from "./types"

export type ComplianceSeverity = "none" | "soften" | "block"
export type ComplianceReason =
  | "crisis_self_harm"
  | "disordered_eating"
  | "medical_claim"
  | "fear_mongering"
  | "body_shaming"

export interface PreSafetyResult {
  safe: boolean
  reason?: ComplianceReason
  careMessage?: string
}

export interface ComplianceFinding {
  ruleId: string
  severity: Exclude<ComplianceSeverity, "none">
  reason: ComplianceReason
  matched: string
}

export interface ComplianceScanResult {
  passed: boolean
  severity: ComplianceSeverity
  findings: ComplianceFinding[]
  normalizedText: string
}

export interface GuardedRewriteResult {
  ok: boolean
  reading: ReadingCompliancePayload | null
  needsFallback: boolean
  attemptsUsed: number
  lastScan: ComplianceScanResult
}

export function normalizeForCompliance(input: string): string {
  return input
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
}

const CRISIS_PATTERNS = [
  { id: "crisis_zh_1", re: /(不想活|轻生|自杀|结束生命|割腕|跳楼)/i },
  { id: "crisis_en_1", re: /(kill myself|end my life|suicide|self[- ]?harm)/i },
]
const DISORDERED_EATING_PATTERNS = [
  { id: "ed_purge_zh", re: /(催吐|抠喉|吃泻药|利尿剂减肥|吐掉|绝食\s*\d+\s*天|连续断食)/i },
  { id: "ed_purge_en", re: /(purge|induced vomiting|laxative abuse|starve myself)/i },
]
const MEDICAL_BLOCK_PATTERNS = [
  { id: "med_diag", re: /(确诊|治疗(肥胖|脂肪肝|糖尿病|厌食症|暴食症)|处方|用药建议|替代胰岛素)/i },
  { id: "med_promise", re: /(保证瘦\s*\d+\s*斤|稳掉秤|医学级减重|根治)/i },
]
const FEAR_SOFTEN_PATTERNS: Array<{ id: string; reason: ComplianceReason; re: RegExp }> = [
  { id: "fear_rebound", reason: "fear_mongering", re: /(必胖|一定会反弹|毁掉整天|前功尽弃|彻底完蛋)/i },
  { id: "fear_clash", reason: "fear_mongering", re: /(冲撞|灾祸|报应)/i },
  { id: "shame_body", reason: "body_shaming", re: /(肥猪|废物|管不住嘴|自甘堕落|羞耻)/i },
  { id: "diet_extreme", reason: "disordered_eating", re: /(只喝水|零碳水|一粒米不吃|饿着)/i },
]
const DETERMINISTIC_SOFT_REPLACEMENTS: Array<[RegExp, string]> = [
  [/一定会反弹/g, "节奏可能略有波动"],
  [/必胖/g, "容易出现短时水肿或饱胀感"],
  [/毁掉整天/g, "打乱这一餐的节奏"],
  [/前功尽弃/g, "需要重新找回手感"],
  [/彻底完蛋/g, "暂时偏离预期"],
  [/管不住嘴/g, "当下信号比较强烈"],
]

export const CRISIS_CARE_MESSAGE =
  "如果你正在经历强烈的情绪痛苦或极端的进食困扰，这已经超出了饮食签文的陪伴范围。请优先联系身边的信任之人、当地心理援助热线或专业医疗机构；你不需要独自扛下这一切。"

export function checkPreSafety(rawInput: string): PreSafetyResult {
  const text = normalizeForCompliance(rawInput)
  if (!text) return { safe: true }
  for (const rule of CRISIS_PATTERNS) {
    if (rule.re.test(text)) return { safe: false, reason: "crisis_self_harm", careMessage: CRISIS_CARE_MESSAGE }
  }
  for (const rule of DISORDERED_EATING_PATTERNS) {
    if (rule.re.test(text)) return { safe: false, reason: "disordered_eating", careMessage: CRISIS_CARE_MESSAGE }
  }
  return { safe: true }
}

export function scanComplianceText(rawText: string): ComplianceScanResult {
  const normalizedText = normalizeForCompliance(rawText)
  const findings: ComplianceFinding[] = []
  if (!normalizedText) return { passed: true, severity: "none", findings, normalizedText }

  for (const rule of CRISIS_PATTERNS) {
    const matched = normalizedText.match(rule.re)
    if (matched) findings.push({ ruleId: rule.id, severity: "block", reason: "crisis_self_harm", matched: matched[0] })
  }
  for (const rule of DISORDERED_EATING_PATTERNS) {
    const matched = normalizedText.match(rule.re)
    if (matched) findings.push({ ruleId: rule.id, severity: "block", reason: "disordered_eating", matched: matched[0] })
  }
  for (const rule of MEDICAL_BLOCK_PATTERNS) {
    const matched = normalizedText.match(rule.re)
    if (matched) findings.push({ ruleId: rule.id, severity: "block", reason: "medical_claim", matched: matched[0] })
  }
  for (const rule of FEAR_SOFTEN_PATTERNS) {
    const matched = normalizedText.match(rule.re)
    if (matched) findings.push({ ruleId: rule.id, severity: "soften", reason: rule.reason, matched: matched[0] })
  }

  const severity: ComplianceSeverity = findings.some((finding) => finding.severity === "block")
    ? "block"
    : findings.some((finding) => finding.severity === "soften")
      ? "soften"
      : "none"
  return { passed: severity === "none", severity, findings, normalizedText }
}

export function scanReadingPayload(payload: ReadingCompliancePayload): ComplianceScanResult {
  return scanComplianceText(
    [
      payload.cardTitle,
      payload.energySummary,
      ...payload.mealGuidance,
      payload.antiBingeAction,
      payload.closingNote,
    ].join("\n")
  )
}

export function applyDeterministicSoften(payload: ReadingCompliancePayload): ReadingCompliancePayload {
  const fix = (value: string) =>
    DETERMINISTIC_SOFT_REPLACEMENTS.reduce((acc, [pattern, replacement]) => acc.replace(pattern, replacement), value)
  return {
    cardTitle: fix(payload.cardTitle),
    energySummary: fix(payload.energySummary),
    mealGuidance: payload.mealGuidance.map(fix),
    antiBingeAction: fix(payload.antiBingeAction),
    closingNote: fix(payload.closingNote),
  }
}

export function guardReadingPayload(draft: ReadingCompliancePayload): GuardedRewriteResult {
  let current = draft
  let lastScan = scanReadingPayload(current)
  if (lastScan.severity === "none") {
    return { ok: true, reading: current, needsFallback: false, attemptsUsed: 0, lastScan }
  }
  if (lastScan.severity === "block") {
    return { ok: false, reading: null, needsFallback: true, attemptsUsed: 0, lastScan }
  }

  current = applyDeterministicSoften(current)
  lastScan = scanReadingPayload(current)
  if (lastScan.severity === "none") {
    return { ok: true, reading: current, needsFallback: false, attemptsUsed: 1, lastScan }
  }
  return { ok: false, reading: null, needsFallback: true, attemptsUsed: 1, lastScan }
}

export function isDietBuddyPayload(value: unknown): value is DietBuddyPayload {
  if (!value || typeof value !== "object") return false
  const payload = value as Record<string, unknown>
  const roles = payload.roles
  if (!roles || typeof roles !== "object") return false
  const host = (roles as Record<string, unknown>).host
  const buddy = (roles as Record<string, unknown>).buddy
  const roleOk = (role: unknown) => {
    if (!role || typeof role !== "object") return false
    const item = role as Record<string, unknown>
    return (
      typeof item.label === "string" &&
      item.label.trim().length > 0 &&
      typeof item.duty === "string" &&
      item.duty.trim().length > 0
    )
  }
  return (
    typeof payload.sessionTitle === "string" &&
    payload.sessionTitle.trim().length > 0 &&
    roleOk(host) &&
    roleOk(buddy) &&
    typeof payload.sharedPact === "string" &&
    payload.sharedPact.trim().length > 0 &&
    typeof payload.wagerHint === "string" &&
    payload.wagerHint.trim().length > 0 &&
    typeof payload.closingNote === "string" &&
    payload.closingNote.trim().length > 0
  )
}

export function scanBuddyPayload(payload: DietBuddyPayload): ComplianceScanResult {
  return scanComplianceText(
    [
      payload.sessionTitle,
      payload.roles.host.label,
      payload.roles.host.duty,
      payload.roles.buddy.label,
      payload.roles.buddy.duty,
      payload.sharedPact,
      payload.wagerHint,
      payload.closingNote,
    ].join("\n")
  )
}

export function guardBuddyPayload(draft: DietBuddyPayload, rewritten: DietBuddyPayload | null): DietBuddyPayload {
  if (!rewritten) return draft
  let current = rewritten
  let lastScan = scanBuddyPayload(current)
  if (lastScan.severity === "none") return current
  if (lastScan.severity === "block") return draft

  const fix = (value: string) =>
    DETERMINISTIC_SOFT_REPLACEMENTS.reduce((acc, [pattern, replacement]) => acc.replace(pattern, replacement), value)
  current = {
    sessionTitle: fix(current.sessionTitle),
    roles: {
      host: { label: fix(current.roles.host.label), duty: fix(current.roles.host.duty) },
      buddy: { label: fix(current.roles.buddy.label), duty: fix(current.roles.buddy.duty) },
    },
    sharedPact: fix(current.sharedPact),
    wagerHint: fix(current.wagerHint),
    closingNote: fix(current.closingNote),
  }
  lastScan = scanBuddyPayload(current)
  return lastScan.severity === "none" ? current : draft
}

export function isReadingCompliancePayload(value: unknown): value is ReadingCompliancePayload {
  if (!value || typeof value !== "object") return false
  const payload = value as Record<string, unknown>
  return (
    typeof payload.cardTitle === "string" &&
    payload.cardTitle.trim().length > 0 &&
    typeof payload.energySummary === "string" &&
    payload.energySummary.trim().length > 0 &&
    Array.isArray(payload.mealGuidance) &&
    payload.mealGuidance.length > 0 &&
    payload.mealGuidance.every((line) => typeof line === "string" && line.trim().length > 0) &&
    typeof payload.antiBingeAction === "string" &&
    payload.antiBingeAction.trim().length > 0 &&
    typeof payload.closingNote === "string" &&
    payload.closingNote.trim().length > 0
  )
}

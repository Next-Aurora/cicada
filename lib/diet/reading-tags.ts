import type { DietTodayReading } from "./types"

export interface DietReadingTags {
  rhythm: string[]
  fit: string[]
  watch: string[]
}

function firstClause(text: string) {
  const clause = text.split(/[，。；;、,.!?！？]/)[0]?.trim() ?? ""
  if (!clause) return ""
  return clause.length > 12 ? clause.slice(0, 12) : clause
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)))
}

export function dietReadingTags(result: DietTodayReading): DietReadingTags {
  return {
    rhythm: unique([result.solarTerm, result.dayStem]),
    fit: unique(result.reading.mealGuidance.map(firstClause)).slice(0, 3),
    watch: unique([firstClause(result.reading.antiBingeAction)]),
  }
}

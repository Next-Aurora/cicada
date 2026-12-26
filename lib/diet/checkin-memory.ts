import crypto from "node:crypto"

import { isDietStoreConfigured, listDietRecentCheckins } from "./api"
import { resolveDietActor } from "./auth-bridge"
import { resolveDietDate } from "./time"
import {
  DIET_CHECKIN_ACTIONS,
  type DietCheckinAction,
  type DietCheckinMemory,
  type DietRecentCheckinRecord,
} from "./types"

function addDays(dateText: string, days: number) {
  const [year = 1970, month = 1, day = 1] = dateText.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

export function summarizeDietCheckinMemory(
  rows: DietRecentCheckinRecord[],
  endDate: string,
  windowDays = 7
): DietCheckinMemory | null {
  if (rows.length === 0) return null

  const actions = Object.fromEntries(DIET_CHECKIN_ACTIONS.map((action) => [action, 0])) as Record<
    DietCheckinAction,
    number
  >
  const dates = new Set<string>()
  for (const row of rows) {
    actions[row.action] += 1
    dates.add(row.date)
  }

  let cursor = dates.has(endDate) ? endDate : addDays(endDate, -1)
  let streakDays = 0
  while (dates.has(cursor)) {
    streakDays += 1
    cursor = addDays(cursor, -1)
  }

  return {
    windowDays,
    total: rows.length,
    streakDays,
    actions,
  }
}

export function dietCheckinMemoryFingerprint(memory: DietCheckinMemory | null) {
  if (!memory) return ""
  return crypto.createHash("sha256").update(JSON.stringify(memory)).digest("hex").slice(0, 16)
}

export async function resolveDietCheckinMemory(): Promise<DietCheckinMemory | null> {
  try {
    const actor = await resolveDietActor()
    if (actor.kind !== "user" || !isDietStoreConfigured()) return null
    const endDate = resolveDietDate(new Date(), actor.timeZone)
    const rows = await listDietRecentCheckins(actor.userToken, endDate, 7)
    return summarizeDietCheckinMemory(rows, endDate, 7)
  } catch {
    return null
  }
}

export async function resolveDietCheckinStreakDays(): Promise<number> {
  try {
    if (!isDietStoreConfigured()) return 0
    const actor = await resolveDietActor()
    const endDate = resolveDietDate(new Date(), actor.timeZone)
    const rows = await listDietRecentCheckins(actor.userToken, endDate, 7)
    return summarizeDietCheckinMemory(rows, endDate, 7)?.streakDays ?? 0
  } catch {
    return 0
  }
}

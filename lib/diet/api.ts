import { isDietCheckinAction, isDietWindowSlot } from "./time"
import type {
  DietCheckinAction,
  DietCheckinRecord,
  DietCheckinSource,
  DietRecentCheckinRecord,
  DietWindowSlot,
} from "./types"

function apiBase() {
  return process.env.CICADA_API_URL?.trim().replace(/\/$/, "") ?? ""
}

function internalToken() {
  return process.env.CICADA_INTERNAL_TOKEN?.trim() ?? ""
}

export function isDietStoreConfigured() {
  return Boolean(apiBase() && internalToken())
}

async function requestDietApi(path: string, init?: RequestInit) {
  const base = apiBase()
  const token = internalToken()
  if (!base || !token) {
    throw new Error("DIET_STORE_UNCONFIGURED")
  }
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Cicada-Internal-Token": token,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  })
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>
  return { status: response.status, ok: response.ok, payload }
}

async function callDietApi(path: string, init?: RequestInit) {
  const result = await requestDietApi(path, init)
  if (!result.ok) {
    const message = typeof result.payload.message === "string" ? result.payload.message : "打卡服务暂时不可用。"
    throw new Error(message)
  }
  return result.payload
}

export async function listDietCheckins(userToken: string, date: string) {
  const query = new URLSearchParams({ userToken, date })
  const payload = await callDietApi(`/internal/diet/checkins?${query.toString()}`)
  const rows = Array.isArray(payload.checkins) ? payload.checkins : []
  const checkins: DietCheckinRecord[] = []
  for (const row of rows) {
    if (!row || typeof row !== "object") continue
    const item = row as Record<string, unknown>
    const windowSlot = item.windowSlot ?? item.WindowSlot
    const action = item.action ?? item.Action
    const source = item.source ?? item.Source
    if (!isDietWindowSlot(windowSlot) || !isDietCheckinAction(action)) continue
    checkins.push({
      windowSlot,
      action,
      source: source === "quick_link" || source === "buddy_receipt" || source === "web_card" ? source : "web_card",
      updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : undefined,
    })
  }
  return checkins
}

export async function listDietRecentCheckins(userToken: string, endDate: string, days = 7) {
  const query = new URLSearchParams({ userToken, endDate, days: String(days) })
  const payload = await callDietApi(`/internal/diet/checkins/recent?${query.toString()}`)
  const rows = Array.isArray(payload.checkins) ? payload.checkins : []
  const checkins: DietRecentCheckinRecord[] = []
  for (const row of rows) {
    if (!row || typeof row !== "object") continue
    const item = row as Record<string, unknown>
    const date = typeof item.date === "string" ? item.date : typeof item.Date === "string" ? item.Date : ""
    const windowSlot = item.windowSlot ?? item.WindowSlot
    const action = item.action ?? item.Action
    const source = item.source ?? item.Source
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isDietWindowSlot(windowSlot) || !isDietCheckinAction(action)) continue
    checkins.push({
      date,
      windowSlot,
      action,
      source: source === "quick_link" || source === "buddy_receipt" || source === "web_card" ? source : "web_card",
    })
  }
  return checkins
}

export async function getDietProfile(userToken: string) {
  const query = new URLSearchParams({ userToken })
  return callDietApi(`/internal/diet/profile?${query.toString()}`)
}

export async function upsertDietProfile(input: {
  userToken: string
  keyVersion: string
  cipherBlob: string
  cipherIv: string
  cipherTag: string
  elementBucket: string
  isThreePillars: boolean
}) {
  return callDietApi("/internal/diet/profile", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function createDietBuddySession(input: {
  hostUserToken: string
  sceneTag: string
  hostSnapshot: string
  createdDate: string
}) {
  return requestDietApi("/internal/diet/buddy/sessions", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function getDietBuddySession(code: string) {
  return requestDietApi(`/internal/diet/buddy/sessions/${encodeURIComponent(code)}`)
}

export async function joinDietBuddySession(
  code: string,
  input: {
    birthMonth: number
    moodTag: string
    visitorHash: string
    visitorKey: string
    resultSeed: string
    payload: string
  }
) {
  return requestDietApi(`/internal/diet/buddy/sessions/${encodeURIComponent(code)}/join`, {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function checkinDietBuddySession(code: string, input: { role: "host" | "buddy"; action: string }) {
  return requestDietApi(`/internal/diet/buddy/sessions/${encodeURIComponent(code)}/checkin`, {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function createDietShareCard(input: {
  sceneTag: string
  dateText: string
  solarTerm: string
  payload: string
}) {
  return requestDietApi("/internal/diet/share-cards", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function getDietShareCard(shareId: string) {
  return requestDietApi(`/internal/diet/share-cards/${encodeURIComponent(shareId)}`)
}

export async function getDietActorToken(derivedKey: string) {
  return requestDietApi(`/internal/diet/actors/${encodeURIComponent(derivedKey)}`)
}

export async function eraseDietData(input: { userToken: string; derivedKey: string; visitorKey: string }) {
  return requestDietApi("/internal/diet/privacy/erase", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function recordDietServeEvent(input: {
  userToken: string
  sceneTag: string
  source: string
  elapsedMs: number
  llmAttempted: boolean
}) {
  return requestDietApi("/internal/diet/serve-events", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function getDietServeHealth(input: {
  windowMinutes: number
  minSamples: number
  fallbackRatio: number
  slowMs: number
}) {
  const query = new URLSearchParams({
    windowMinutes: String(input.windowMinutes),
    minSamples: String(input.minSamples),
    fallbackRatio: String(input.fallbackRatio),
    slowMs: String(input.slowMs),
  })
  return requestDietApi(`/internal/diet/serve-health?${query.toString()}`)
}

export async function hitDietRateLimit(input: { bucketKey: string; limit: number; windowSeconds: number }) {
  return requestDietApi("/internal/diet/rate-limit", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export async function upsertDietCheckin(input: {
  userToken: string
  checkinDate: string
  windowSlot: DietWindowSlot
  action: DietCheckinAction
  source: DietCheckinSource
  userTz: string
}) {
  return callDietApi("/internal/diet/checkins", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

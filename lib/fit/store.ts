import { defaultTarget, getExercise } from "./exercises"
import type {
  FitData,
  FitSettings,
  ScheduleEntry,
  SessionRecord,
  SetResult,
  WorkoutItem,
  WorkoutTemplate,
} from "./types"

export const FIT_STORAGE_KEY = "cicada-fit-v1"
export const FIT_STORAGE_VERSION = 1

export const DEFAULT_SETTINGS: FitSettings = {
  voiceEnabled: false,
  voiceRate: 1,
  mirror: true,
  showSkeleton: true,
  lastDeviceId: "",
}

export function defaultFitData(): FitData {
  return {
    templates: [],
    schedules: [],
    sessions: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}

export function uid(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function createWorkoutItem(exerciseId: WorkoutItem["exerciseId"]): WorkoutItem {
  const exercise = getExercise(exerciseId)
  return {
    id: uid("item"),
    exerciseId,
    sets: exercise?.defaultSets ?? 3,
    targetReps: exercise?.unit === "reps" ? defaultTarget(exercise) : undefined,
    targetDuration: exercise?.unit === "seconds" ? defaultTarget(exercise) : undefined,
    restSeconds: exercise?.restSeconds ?? 60,
    aiEnabled: exercise?.aiStatus === "supported",
  }
}

export function createTemplate(name = "新的训练模板"): WorkoutTemplate {
  const now = Date.now()
  return {
    id: uid("template"),
    name,
    description: "",
    items: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function readFitData(): FitData {
  if (typeof window === "undefined") return defaultFitData()
  try {
    const raw = window.localStorage.getItem(FIT_STORAGE_KEY)
    if (!raw) return defaultFitData()
    const parsed: unknown = JSON.parse(raw)
    return normalizeFitData(parsed)
  } catch {
    return defaultFitData()
  }
}

export function writeFitData(data: FitData) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      FIT_STORAGE_KEY,
      JSON.stringify({ version: FIT_STORAGE_VERSION, data })
    )
  } catch {
    // 配额或隐私模式可能导致写入失败；不阻塞训练流程。
  }
}

export function clearFitData() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(FIT_STORAGE_KEY)
}

function normalizeFitData(value: unknown): FitData {
  const fallback = defaultFitData()
  if (!isRecord(value)) return fallback
  const data = isRecord(value.data) ? value.data : value

  return {
    templates: asArray(data.templates).flatMap((item) => (isTemplate(item) ? [item] : [])),
    schedules: asArray(data.schedules).flatMap((item) => (isSchedule(item) ? [item] : [])),
    sessions: asArray(data.sessions).flatMap((item) => (isSession(item) ? [item] : [])),
    settings: normalizeSettings(data.settings),
  }
}

function normalizeSettings(value: unknown): FitSettings {
  if (!isRecord(value)) return { ...DEFAULT_SETTINGS }
  return {
    voiceEnabled: Boolean(value.voiceEnabled),
    voiceRate: clampNumber(value.voiceRate, 0.6, 1.8, DEFAULT_SETTINGS.voiceRate),
    mirror: value.mirror === undefined ? DEFAULT_SETTINGS.mirror : Boolean(value.mirror),
    showSkeleton: value.showSkeleton === undefined ? DEFAULT_SETTINGS.showSkeleton : Boolean(value.showSkeleton),
    lastDeviceId: typeof value.lastDeviceId === "string" ? value.lastDeviceId : "",
  }
}

function isTemplate(value: unknown): value is WorkoutTemplate {
  if (!isRecord(value)) return false
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.createdAt === "number" &&
    Array.isArray(value.items) &&
    value.items.every(isWorkoutItem)
  )
}

function isWorkoutItem(value: unknown): value is WorkoutItem {
  if (!isRecord(value)) return false
  return (
    typeof value.id === "string" &&
    typeof value.exerciseId === "string" &&
    Boolean(getExercise(value.exerciseId)) &&
    typeof value.sets === "number" &&
    typeof value.restSeconds === "number"
  )
}

function isSchedule(value: unknown): value is ScheduleEntry {
  if (!isRecord(value)) return false
  return (
    typeof value.id === "string" &&
    typeof value.templateId === "string" &&
    typeof value.startDate === "string" &&
    (value.repeat === "none" || value.repeat === "weekly") &&
    Array.isArray(value.weekdays)
  )
}

function isSession(value: unknown): value is SessionRecord {
  if (!isRecord(value)) return false
  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.startedAt === "number" &&
    Array.isArray(value.sets)
  )
}

function isSet(value: unknown): value is SetResult {
  return isRecord(value) && typeof value.id === "string" && typeof value.exerciseId === "string"
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric)) return fallback
  return Math.min(max, Math.max(min, numeric))
}

export { isSet }

/** Fit 模块共享类型。所有时间均为本地毫秒时间戳，日期使用本地 YYYY-MM-DD。 */

export type ExerciseCategory = "lower-body" | "core" | "upper-body" | "full-body"

export type Difficulty = "beginner" | "intermediate" | "advanced"

export type ExerciseUnit = "reps" | "seconds"

export type CameraView = "side" | "front" | "side-or-front"

export type AiStatus = "supported" | "demo"

export type ExerciseId = "squat" | "plank" | "pushup" | "lunge" | "jumping-jack"

export type ExerciseError = {
  code: string
  name: string
  correction: string
}

export type Exercise = {
  id: ExerciseId
  name: string
  englishName: string
  category: ExerciseCategory
  difficulty: Difficulty
  unit: ExerciseUnit
  view: CameraView
  aiStatus: AiStatus
  aiNote: string
  summary: string
  muscles: string[]
  equipment: string[]
  defaultSets: number
  defaultReps?: number
  defaultDuration?: number
  restSeconds: number
  steps: string[]
  errors: ExerciseError[]
  cues: string[]
  /** 需要展示的可评估指标。仅作 UI 说明，实际可评估性由引擎判断。 */
  metrics: string[]
  accent: string
}

export type WorkoutItem = {
  id: string
  exerciseId: ExerciseId
  sets: number
  targetReps?: number
  targetDuration?: number
  restSeconds: number
  aiEnabled: boolean
}

export type WorkoutTemplate = {
  id: string
  name: string
  description: string
  items: WorkoutItem[]
  createdAt: number
  updatedAt: number
}

export type ScheduleRepeat = "none" | "weekly"

export type ScheduleEntry = {
  id: string
  templateId: string
  /** 首次安排的本地日期 YYYY-MM-DD。 */
  startDate: string
  repeat: ScheduleRepeat
  /** 每周重复的星期，0=周日。repeat=none 时忽略。 */
  weekdays: number[]
  /** 可选结束日期，包含当天。 */
  endDate?: string
  createdAt: number
}

export type FeedbackSeverity = "info" | "warning" | "error"

export type FeedbackEvent = {
  id: string
  code: string
  message: string
  severity: FeedbackSeverity
  at: number
}

export type SetResult = {
  id: string
  exerciseId: ExerciseId
  setNumber: number
  unit: ExerciseUnit
  target: number
  actual: number
  quality: number | null
  coverage: number
  durationMs: number
  restMs: number
  assessability: string
  metrics: Record<string, number>
  feedback: FeedbackEvent[]
  aiEnabled: boolean
}

export type SessionSource = "ai" | "manual" | "mixed"

export type SessionRecord = {
  id: string
  title: string
  templateId?: string
  startedAt: number
  endedAt: number
  durationMs: number
  totalReps: number
  totalHoldMs: number
  avgQuality: number | null
  sets: SetResult[]
  source: SessionSource
  engine: {
    engineVersion: string
    poseModel: string
    delegate: string
  }
}

export type FitSettings = {
  voiceEnabled: boolean
  voiceRate: number
  mirror: boolean
  showSkeleton: boolean
  lastDeviceId: string
}

export type FitData = {
  templates: WorkoutTemplate[]
  schedules: ScheduleEntry[]
  sessions: SessionRecord[]
  settings: FitSettings
}

export const ENGINE_VERSION = "fit-engine/0.1.0"
export const POSE_MODEL_NAME = "pose_landmarker_lite/float16/1"

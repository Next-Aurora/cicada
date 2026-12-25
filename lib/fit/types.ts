/** Fit 模块共享类型。所有时间均为本地毫秒时间戳，日期使用本地 YYYY-MM-DD。 */

import type { ExercisePattern } from "./pattern"

export type ExerciseCategory = "lower-body" | "core" | "upper-body" | "full-body"

/** exercises-dataset 的 10 个身体部位，短横线形式。 */
export type BodyPart =
  | "upper-arms"
  | "upper-legs"
  | "back"
  | "waist"
  | "chest"
  | "shoulders"
  | "lower-legs"
  | "lower-arms"
  | "cardio"
  | "neck"

export type Difficulty = "beginner" | "intermediate" | "advanced"

export type ExerciseUnit = "reps" | "seconds"

export type CameraView = "side" | "front" | "side-or-front"

/** supported 表示有通过验收的评估器；manual 表示只能手动记录。 */
export type AiStatus = "supported" | "manual"

/** 动作 key。手写动作是 "squat" 这类短名，目录动作是 "0025-barbell-bench-press"。 */
export type ExerciseId = string

export type ExerciseError = {
  code: string
  name: string
  correction: string
}

/** 预留的媒体槽位。当前只启用 MIT 数据目录，Gym visual 的图与 GIF 未接入。 */
export type ExerciseMedia = {
  thumbnail?: string
  animation?: string
  attribution?: string
}

export type Exercise = {
  id: ExerciseId
  /** 对应 exercises-dataset 的数字 id；手写动作可能没有。 */
  datasetId?: string
  name: string
  englishName: string
  category: ExerciseCategory
  bodyPart: BodyPart
  /** 自产矢量示范的动作模式；没有合适模式时为空。 */
  pattern?: ExercisePattern
  difficulty?: Difficulty
  unit: ExerciseUnit
  view: CameraView
  aiStatus: AiStatus
  aiNote: string
  summary: string
  muscles: string[]
  secondaryMuscles: string[]
  equipment: string[]
  /** 主要目标肌群（英文 key，展示时经 muscleLabel 翻译）。 */
  target: string
  /** 主要协同肌群（英文 key）。 */
  muscleGroup: string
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
  /** 手写动作保留更完整的要点与默认值；目录动作使用数据集生成的默认值。 */
  curated: boolean
  media?: ExerciseMedia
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

export type SessionSource = "ai" | "manual" | "mixed" | "follow"

export type SessionRecord = {
  id: string
  title: string
  templateId?: string
  /** 跟练节目 id；普通模板训练为空。 */
  programId?: string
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

/** 跟练节目里的一段：工作段或休息段。 */
export type FollowSegment = {
  id: string
  kind: "work" | "rest"
  exerciseId?: ExerciseId
  durationSec: number
  /** 摄像头跟练时的目标次数；仅对支持自动计数的动作生效。 */
  targetReps?: number
  cue?: string
}

/** 内置跟练节目；与模板训练分开，线性时间轴推进。 */
export type FollowProgram = {
  id: string
  title: string
  description: string
  level: Difficulty
  accent: string
  segments: FollowSegment[]
}

export const ENGINE_VERSION = "fit-engine/0.1.0"
export const POSE_MODEL_NAME = "pose_landmarker_lite/float16/1"

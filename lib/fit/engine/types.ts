import type { FeedbackSeverity } from "../types"
import type { PosePoints } from "./pose"

export type Assessability = "READY" | "DEGRADED" | "NOT_ASSESSABLE" | "TRACKING_LOST"

export type FeedbackSignal = {
  code: string
  message: string
  severity: FeedbackSeverity
  priority: 1 | 2 | 3
}

export type EvaluateInput = {
  points: PosePoints
  aspect: number
  /** 与采集帧一致的单调毫秒时间戳。 */
  timestamp: number
  poseCount: number
}

export type FrameEvaluation = {
  exerciseId: string
  phase: string
  assessability: Assessability
  reason?: string
  /** 当前可评估指标覆盖比例 0-1。 */
  coverage: number
  /** 只在覆盖足够时给出；否则为 null。 */
  quality: number | null
  repCount: number
  repCompleted: boolean
  holdMs: number
  validHoldMs: number
  interruptedMs: number
  metrics: Record<string, number>
  feedback: FeedbackSignal[]
}

export type Evaluator = {
  exerciseId: string
  reset(): void
  evaluate(input: EvaluateInput): FrameEvaluation
  snapshot(): FrameEvaluation
}

export function emptyEvaluation(exerciseId: string): FrameEvaluation {
  return {
    exerciseId,
    phase: "idle",
    assessability: "TRACKING_LOST",
    coverage: 0,
    quality: null,
    repCount: 0,
    repCompleted: false,
    holdMs: 0,
    validHoldMs: 0,
    interruptedMs: 0,
    metrics: {},
    feedback: [],
  }
}

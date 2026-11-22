import { angleDeg, averageVisibility, midpoint, shoulderSeparationRatio, toPixel } from "./geometry"
import { allVisible } from "./pose"
import { emptyEvaluation, type EvaluateInput, type Evaluator, type FeedbackSignal, type FrameEvaluation } from "./types"

const CONFIG = {
  minLandmarkVisibility: 0.5,
  alignmentValid: 155,
  alignmentWarn: 165,
  maxFrameGapMs: 1200,
  maxAccumulatedGapMs: 1000,
  sagRatio: 0.045,
  postureWarnHoldMs: 350,
  frontalRatio: 0.62,
} as const

type PlankState = {
  lastTimestamp: number | null
  holdMs: number
  validHoldMs: number
  interruptedMs: number
  holding: boolean
  alignmentSum: number
  alignmentCount: number
  minAlignment: number
  sagSince: number | null
  pikeSince: number | null
  sagWarned: boolean
  pikeWarned: boolean
  lastQuality: number | null
  lastEvaluation: FrameEvaluation
}

function freshState(): PlankState {
  return {
    lastTimestamp: null,
    holdMs: 0,
    validHoldMs: 0,
    interruptedMs: 0,
    holding: false,
    alignmentSum: 0,
    alignmentCount: 0,
    minAlignment: 180,
    sagSince: null,
    pikeSince: null,
    sagWarned: false,
    pikeWarned: false,
    lastQuality: null,
    lastEvaluation: emptyEvaluation("plank"),
  }
}

const ALIGNMENT_SCORE: Array<[number, number]> = [
  [158, 45],
  [165, 65],
  [170, 80],
  [175, 92],
  [Number.POSITIVE_INFINITY, 100],
]

export function createPlankEvaluator(): Evaluator {
  let state = freshState()

  const reset = () => {
    state = freshState()
  }

  const evaluate = (input: EvaluateInput): FrameEvaluation => {
    const { points, aspect, timestamp, poseCount } = input
    const feedback: FeedbackSignal[] = []

    if (poseCount === 0) {
      state.holding = false
      const result = { ...emptyEvaluation("plank"), assessability: "TRACKING_LOST" as const, reason: "等待人体进入画面" }
      state.lastEvaluation = result
      return result
    }

    if (poseCount > 1) {
      state.holding = false
      const result = { ...emptyEvaluation("plank"), assessability: "NOT_ASSESSABLE" as const, reason: "检测到多人，请确保画面中只有你一人" }
      state.lastEvaluation = result
      return result
    }

    const left = { shoulder: points.leftShoulder, hip: points.leftHip, ankle: points.leftAnkle }
    const right = { shoulder: points.rightShoulder, hip: points.rightHip, ankle: points.rightAnkle }
    const leftScore = averageVisibility([left.shoulder, left.hip, left.ankle])
    const rightScore = averageVisibility([right.shoulder, right.hip, right.ankle])
    const chosen = leftScore >= rightScore ? left : right

    const hipMid =
      left.hip && right.hip
        ? midpoint(toPixel(left.hip, aspect), toPixel(right.hip, aspect))
        : chosen.hip
          ? toPixel(chosen.hip, aspect)
          : null
    const frontal =
      hipMid !== null && shoulderSeparationRatio(points.leftShoulder, points.rightShoulder, hipMid, aspect) > CONFIG.frontalRatio

    if (frontal) {
      state.holding = false
      const result = {
        ...emptyEvaluation("plank"),
        holdMs: state.holdMs,
        validHoldMs: state.validHoldMs,
        interruptedMs: state.interruptedMs,
        assessability: "NOT_ASSESSABLE" as const,
        reason: "请侧身面对摄像头，正面视角无法评估躯干对齐",
      }
      state.lastEvaluation = result
      return result
    }

    if (!allVisible([chosen.shoulder, chosen.hip, chosen.ankle], CONFIG.minLandmarkVisibility) || !chosen.shoulder || !chosen.hip || !chosen.ankle) {
      state.holding = false
      const result = {
        ...emptyEvaluation("plank"),
        holdMs: state.holdMs,
        validHoldMs: state.validHoldMs,
        interruptedMs: state.interruptedMs,
        assessability: "TRACKING_LOST" as const,
        reason: "请让肩、髋、踝完整进入画面",
      }
      state.lastEvaluation = result
      return result
    }

    const shoulder = toPixel(chosen.shoulder, aspect)
    const hip = toPixel(chosen.hip, aspect)
    const ankle = toPixel(chosen.ankle, aspect)
    const alignment = angleDeg(shoulder, hip, ankle)
    const offsetRatio = hipOffsetRatio(shoulder, hip, ankle)

    if (!Number.isFinite(alignment) || !Number.isFinite(offsetRatio)) {
      state.holding = false
      const result = { ...emptyEvaluation("plank"), assessability: "TRACKING_LOST" as const, reason: "关键点位置异常，正在重新获取姿态" }
      state.lastEvaluation = result
      return result
    }

    const gap = state.lastTimestamp === null ? 0 : timestamp - state.lastTimestamp
    state.lastTimestamp = timestamp

    if (gap > CONFIG.maxFrameGapMs) {
      state.holding = false
      state.sagSince = null
      state.pikeSince = null
      state.interruptedMs += CONFIG.maxAccumulatedGapMs
      const result: FrameEvaluation = {
        exerciseId: "plank",
        phase: "暂停",
        assessability: "DEGRADED",
        reason: "帧间隔过长，有效保持计时已暂停",
        coverage: 0,
        quality: state.lastQuality,
        repCount: 0,
        repCompleted: false,
        holdMs: state.holdMs,
        validHoldMs: state.validHoldMs,
        interruptedMs: state.interruptedMs,
        metrics: { alignmentAngle: round(alignment), hipOffset: round(offsetRatio) },
        feedback,
      }
      state.lastEvaluation = result
      return result
    }

    const dt = Math.min(Math.max(gap, 0), CONFIG.maxAccumulatedGapMs)
    const validPosture = alignment >= CONFIG.alignmentValid

    if (dt > 0) {
      state.holding = true
      state.holdMs += dt
      if (validPosture) {
        state.validHoldMs += dt
        state.alignmentSum += alignment
        state.alignmentCount += 1
        state.minAlignment = Math.min(state.minAlignment, alignment)
      } else {
        state.interruptedMs += dt
      }
    }

    // 髋部下沉/抬高需要持续存在才提示。
    if (offsetRatio > CONFIG.sagRatio) {
      if (state.sagSince === null) state.sagSince = timestamp
      state.pikeSince = null
      if (!state.sagWarned && timestamp - state.sagSince >= CONFIG.postureWarnHoldMs) {
        state.sagWarned = true
        feedback.push({ code: "plank-sag", message: "收紧臀部，把髋部稍微抬高。", severity: "warning", priority: 2 })
      }
    } else if (offsetRatio < -CONFIG.sagRatio) {
      if (state.pikeSince === null) state.pikeSince = timestamp
      state.sagSince = null
      if (!state.pikeWarned && timestamp - state.pikeSince >= CONFIG.postureWarnHoldMs) {
        state.pikeWarned = true
        feedback.push({ code: "plank-pike", message: "髋部稍微放下，让身体回到一条直线。", severity: "warning", priority: 2 })
      }
    } else {
      state.sagSince = null
      state.pikeSince = null
    }

    if (alignment < CONFIG.alignmentWarn) {
      state.lastQuality = null
    } else {
      state.lastQuality = qualityFromAlignment(state.alignmentCount > 0 ? state.alignmentSum / state.alignmentCount : alignment)
    }

    const result: FrameEvaluation = {
      exerciseId: "plank",
      phase: state.holding ? (validPosture ? "保持中" : "需要调整") : "等待保持",
      assessability: validPosture ? "READY" : "DEGRADED",
      reason: validPosture ? undefined : "身体没有保持在一条直线上，有效计时暂停",
      coverage: 1,
      quality: state.lastQuality,
      repCount: 0,
      repCompleted: false,
      holdMs: state.holdMs,
      validHoldMs: state.validHoldMs,
      interruptedMs: state.interruptedMs,
      metrics: {
        alignmentAngle: round(alignment),
        hipOffset: round(offsetRatio),
        averageAlignment: round(state.alignmentCount > 0 ? state.alignmentSum / state.alignmentCount : alignment),
        minAlignment: round(state.minAlignment),
      },
      feedback,
    }
    state.lastEvaluation = result
    return result
  }

  return {
    exerciseId: "plank",
    reset,
    evaluate,
    snapshot: () => state.lastEvaluation,
  }
}

function hipOffsetRatio(shoulder: { x: number; y: number }, hip: { x: number; y: number }, ankle: { x: number; y: number }) {
  const dx = ankle.x - shoulder.x
  const dy = ankle.y - shoulder.y
  const length = Math.hypot(dx, dy)
  if (length <= 1e-6) return Number.NaN
  const lineY = shoulder.y + (dy * (hip.x - shoulder.x)) / dx
  if (!Number.isFinite(lineY)) {
    // 肩与踝几乎竖直排列时，用垂直方向判断。
    return (hip.y - shoulder.y) / length
  }
  return (hip.y - lineY) / length
}

function qualityFromAlignment(value: number) {
  for (const [limit, score] of ALIGNMENT_SCORE) {
    if (value <= limit) return score
  }
  return 100
}

function round(value: number) {
  return Math.round(value * 10) / 10
}

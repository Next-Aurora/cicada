import {
  angleDeg,
  averageVisibility,
  clamp,
  midpoint,
  scoreFromThresholds,
  shoulderSeparationRatio,
  toPixel,
  torsoLeanDeg,
} from "./geometry"
import { allVisible, visible } from "./pose"
import { emptyEvaluation, type EvaluateInput, type Evaluator, type FeedbackSignal, type FrameEvaluation } from "./types"

const CONFIG = {
  enterDescent: 148,
  bottomThreshold: 112,
  exitBottom: 122,
  standingThreshold: 158,
  minRepDurationMs: 450,
  maxFrameGapMs: 1200,
  minLandmarkVisibility: 0.5,
  torsoLeanWarn: 40,
  torsoWarnHoldMs: 300,
  depthWarnAngle: 105,
  frontalRatio: 0.62,
  valgusRatio: 0.12,
} as const

type Phase = "idle" | "standing" | "descending" | "bottom" | "ascending"

type SquatState = {
  phase: Phase
  repCount: number
  repStartedAt: number | null
  lastTimestamp: number | null
  minKnee: number
  maxLean: number
  depthWarned: boolean
  torsoWarned: boolean
  valgusWarned: boolean
  torsoOverSince: number | null
  lastQuality: number | null
  lastCoverage: number
  lastMetrics: Record<string, number>
  lastEvaluation: FrameEvaluation
}

function freshState(): SquatState {
  return {
    phase: "idle",
    repCount: 0,
    repStartedAt: null,
    lastTimestamp: null,
    minKnee: Number.POSITIVE_INFINITY,
    maxLean: 0,
    depthWarned: false,
    torsoWarned: false,
    valgusWarned: false,
    torsoOverSince: null,
    lastQuality: null,
    lastCoverage: 0,
    lastMetrics: {},
    lastEvaluation: emptyEvaluation("squat"),
  }
}

const DEPTH_SCORE: Array<[number, number]> = [
  [95, 100],
  [105, 88],
  [112, 70],
  [Number.POSITIVE_INFINITY, 45],
]

const LEAN_SCORE: Array<[number, number]> = [
  [25, 100],
  [35, 82],
  [45, 55],
  [Number.POSITIVE_INFINITY, 30],
]

const SYMMETRY_SCORE: Array<[number, number]> = [
  [8, 100],
  [15, 78],
  [Number.POSITIVE_INFINITY, 48],
]

function depthScore(minKnee: number) {
  return scoreFromThresholds(minKnee, DEPTH_SCORE)
}

function leanScore(lean: number) {
  return scoreFromThresholds(lean, LEAN_SCORE)
}

function symmetryScore(diff: number) {
  return scoreFromThresholds(diff, SYMMETRY_SCORE)
}

function warning(code: string, message: string, severity: FeedbackSignal["severity"], priority: FeedbackSignal["priority"]): FeedbackSignal {
  return { code, message, severity, priority }
}

export function createSquatEvaluator(): Evaluator {
  let state = freshState()

  const reset = () => {
    state = freshState()
  }

  const evaluate = (input: EvaluateInput): FrameEvaluation => {
    const { points, aspect, timestamp, poseCount } = input
    const feedback: FeedbackSignal[] = []

    if (poseCount === 0) {
      state.phase = "idle"
      state.repStartedAt = null
      const result: FrameEvaluation = {
        ...emptyEvaluation("squat"),
        repCount: state.repCount,
        assessability: "TRACKING_LOST",
        reason: "等待人体进入画面",
      }
      state.lastEvaluation = result
      return result
    }

    if (poseCount > 1) {
      state.phase = "idle"
      state.repStartedAt = null
      const result: FrameEvaluation = {
        ...emptyEvaluation("squat"),
        repCount: state.repCount,
        assessability: "NOT_ASSESSABLE",
        reason: "检测到多人，请确保画面中只有你一人",
      }
      state.lastEvaluation = result
      return result
    }

    const left = {
      shoulder: points.leftShoulder,
      hip: points.leftHip,
      knee: points.leftKnee,
      ankle: points.leftAnkle,
    }
    const right = {
      shoulder: points.rightShoulder,
      hip: points.rightHip,
      knee: points.rightKnee,
      ankle: points.rightAnkle,
    }

    const leftScore = averageVisibility([left.shoulder, left.hip, left.knee, left.ankle])
    const rightScore = averageVisibility([right.shoulder, right.hip, right.knee, right.ankle])
    const chosen = leftScore >= rightScore ? left : right
    const side = leftScore >= rightScore ? "left" : "right"

    const hipMid =
      left.hip && right.hip
        ? midpoint(toPixel(left.hip, aspect), toPixel(right.hip, aspect))
        : chosen.hip
          ? toPixel(chosen.hip, aspect)
          : null
    const frontal =
      hipMid !== null && shoulderSeparationRatio(points.leftShoulder, points.rightShoulder, hipMid, aspect) > CONFIG.frontalRatio

    const lowerReady = allVisible([chosen.hip, chosen.knee, chosen.ankle], CONFIG.minLandmarkVisibility)
    const upperReady = allVisible([chosen.shoulder, chosen.hip], CONFIG.minLandmarkVisibility)

    if (!lowerReady || !chosen.hip || !chosen.knee || !chosen.ankle) {
      state.phase = "idle"
      state.repStartedAt = null
      const result: FrameEvaluation = {
        ...emptyEvaluation("squat"),
        repCount: state.repCount,
        assessability: "TRACKING_LOST",
        reason: "请让髋、膝、踝完整进入画面",
      }
      state.lastEvaluation = result
      return result
    }

    const kneeAngle = angleDeg(toPixel(chosen.hip, aspect), toPixel(chosen.knee, aspect), toPixel(chosen.ankle, aspect))
    if (!Number.isFinite(kneeAngle)) {
      const result: FrameEvaluation = {
        ...emptyEvaluation("squat"),
        repCount: state.repCount,
        assessability: "TRACKING_LOST",
        reason: "关键点位置异常，正在重新获取姿态",
      }
      state.lastEvaluation = result
      return result
    }

    const dt = state.lastTimestamp === null ? 0 : timestamp - state.lastTimestamp
    const gapTooLong = state.lastTimestamp !== null && dt > CONFIG.maxFrameGapMs
    state.lastTimestamp = timestamp

    if (gapTooLong) {
      state.phase = kneeAngle >= CONFIG.standingThreshold ? "standing" : "idle"
      state.repStartedAt = null
      state.torsoOverSince = null
      const result: FrameEvaluation = {
        ...emptyEvaluation("squat"),
        repCount: state.repCount,
        assessability: "DEGRADED",
        reason: "帧间隔过长，已重置本组动作状态",
        metrics: { kneeAngle: round(kneeAngle) },
      }
      state.lastEvaluation = result
      return result
    }

    const lean =
      upperReady && chosen.shoulder
        ? torsoLeanDeg(toPixel(chosen.shoulder, aspect), toPixel(chosen.hip, aspect))
        : Number.NaN

    const leftKneeAngle =
      left.hip && left.knee && left.ankle && visible(left.hip) && visible(left.knee) && visible(left.ankle)
        ? angleDeg(toPixel(left.hip, aspect), toPixel(left.knee, aspect), toPixel(left.ankle, aspect))
        : Number.NaN
    const rightKneeAngle =
      right.hip && right.knee && right.ankle && visible(right.hip) && visible(right.knee) && visible(right.ankle)
        ? angleDeg(toPixel(right.hip, aspect), toPixel(right.knee, aspect), toPixel(right.ankle, aspect))
        : Number.NaN

    let repCompleted = false

    if (state.phase === "idle") {
      if (kneeAngle >= CONFIG.standingThreshold) state.phase = "standing"
    } else if (state.phase === "standing") {
      if (kneeAngle <= CONFIG.enterDescent) {
        state.phase = "descending"
        state.repStartedAt = timestamp
        state.minKnee = kneeAngle
        state.maxLean = Number.isFinite(lean) ? lean : 0
        state.depthWarned = false
        state.torsoWarned = false
        state.valgusWarned = false
        state.torsoOverSince = null
      }
    } else if (state.phase === "descending") {
      state.minKnee = Math.min(state.minKnee, kneeAngle)
      if (Number.isFinite(lean)) state.maxLean = Math.max(state.maxLean, lean)

      if (kneeAngle <= CONFIG.bottomThreshold) {
        state.phase = "bottom"
      } else if (kneeAngle >= CONFIG.standingThreshold) {
        // 没有经过底部就站直，视为无效路径，不计数。
        state.phase = "standing"
        state.repStartedAt = null
      }
    } else if (state.phase === "bottom") {
      state.minKnee = Math.min(state.minKnee, kneeAngle)
      if (Number.isFinite(lean)) state.maxLean = Math.max(state.maxLean, lean)
      if (kneeAngle >= CONFIG.exitBottom) state.phase = "ascending"
    } else if (state.phase === "ascending") {
      state.minKnee = Math.min(state.minKnee, kneeAngle)
      if (Number.isFinite(lean)) state.maxLean = Math.max(state.maxLean, lean)
      if (kneeAngle >= CONFIG.standingThreshold) {
        const duration = state.repStartedAt === null ? 0 : timestamp - state.repStartedAt
        if (duration >= CONFIG.minRepDurationMs && Number.isFinite(state.minKnee)) {
          state.repCount += 1
          repCompleted = true
          const quality = computeQuality(state.minKnee, state.maxLean, leftKneeAngle, rightKneeAngle, upperReady, frontal)
          state.lastQuality = quality.quality
          state.lastCoverage = quality.coverage
          state.lastMetrics = quality.metrics
          if (state.minKnee > CONFIG.depthWarnAngle && !state.depthWarned) {
            state.depthWarned = true
            feedback.push(
              warning("squat-depth", "再向下一点，让大腿更接近与地面平行。", "warning", 2)
            )
          }
        }
        state.phase = "standing"
        state.repStartedAt = null
      } else if (kneeAngle <= CONFIG.bottomThreshold) {
        state.phase = "bottom"
      }
    }

    // 躯干前倾需要持续出现，避免单帧抖动触发语音。
    if (Number.isFinite(lean) && !frontal) {
      if (lean > CONFIG.torsoLeanWarn) {
        if (state.torsoOverSince === null) state.torsoOverSince = timestamp
        if (!state.torsoWarned && timestamp - state.torsoOverSince >= CONFIG.torsoWarnHoldMs) {
          state.torsoWarned = true
          feedback.push(warning("squat-torso", "收紧核心，胸口保持打开，减少躯干前倾。", "warning", 2))
        }
      } else {
        state.torsoOverSince = null
      }
    }

    // 正面视角才做膝盖内扣提示，侧面不做不可见的左右判断。
    if (
      frontal &&
      !state.valgusWarned &&
      (state.phase === "bottom" || state.phase === "ascending") &&
      kneeInwardRatio(chosen.hip, chosen.knee, chosen.ankle, side, aspect) > CONFIG.valgusRatio
    ) {
      state.valgusWarned = true
      feedback.push(warning("squat-valgus", "让膝盖朝向脚尖方向，避免向内扣。", "error", 3))
    }

    const coverage = currentCoverage(upperReady, frontal)
    const quality = coverage >= 0.4 ? state.lastQuality : null

    const assessability = upperReady ? "READY" : "DEGRADED"
    const result: FrameEvaluation = {
      exerciseId: "squat",
      phase: phaseLabel(state.phase),
      assessability,
      reason: upperReady ? undefined : "上半身关键点不完整，仅评估下蹲幅度",
      coverage,
      quality,
      repCount: state.repCount,
      repCompleted,
      holdMs: 0,
      validHoldMs: 0,
      interruptedMs: 0,
      metrics: {
        kneeAngle: round(kneeAngle),
        ...(Number.isFinite(lean) ? { torsoLean: round(lean) } : {}),
        ...(Number.isFinite(leftKneeAngle) && Number.isFinite(rightKneeAngle)
          ? { kneeSymmetry: round(Math.abs(leftKneeAngle - rightKneeAngle)) }
          : {}),
        ...(Number.isFinite(state.minKnee) ? { minKneeAngle: round(state.minKnee) } : {}),
      },
      feedback,
    }
    state.lastCoverage = coverage
    state.lastEvaluation = result
    return result
  }

  return {
    exerciseId: "squat",
    reset,
    evaluate,
    snapshot: () => state.lastEvaluation,
  }
}

function computeQuality(
  minKnee: number,
  maxLean: number,
  leftKneeAngle: number,
  rightKneeAngle: number,
  upperReady: boolean,
  frontal: boolean
) {
  const metrics: Record<string, number> = {
    depthScore: round(depthScore(minKnee)),
  }

  let weighted = depthScore(minKnee) * 0.6
  let weight = 0.6

  if (upperReady && Number.isFinite(maxLean) && !frontal) {
    const lean = leanScore(maxLean)
    weighted += lean * 0.25
    weight += 0.25
    metrics.torsoScore = round(lean)
  }

  if (frontal && Number.isFinite(leftKneeAngle) && Number.isFinite(rightKneeAngle)) {
    const symmetry = symmetryScore(Math.abs(leftKneeAngle - rightKneeAngle))
    weighted += symmetry * 0.15
    weight += 0.15
    metrics.symmetryScore = round(symmetry)
  }

  const coverage = weight
  return {
    quality: coverage > 0 ? Math.round(weighted / weight) : null,
    coverage: round(coverage),
    metrics,
  }
}

function currentCoverage(upperReady: boolean, frontal: boolean) {
  let weight = 0.6
  if (upperReady && !frontal) weight += 0.25
  if (frontal) weight += 0.15
  return round(clamp(weight, 0, 1))
}

function kneeInwardRatio(
  hip: { x: number; y: number },
  knee: { x: number; y: number },
  ankle: { x: number; y: number },
  side: "left" | "right",
  aspect: number
) {
  const h = toPixel(hip, aspect)
  const k = toPixel(knee, aspect)
  const a = toPixel(ankle, aspect)
  if (Math.abs(a.y - h.y) <= 1e-6) return 0
  const lineX = h.x + ((a.x - h.x) * (k.y - h.y)) / (a.y - h.y)
  const offset = k.x - lineX
  const scale = Math.hypot(a.x - h.x, a.y - h.y)
  if (scale <= 1e-6) return 0
  const inward = side === "left" ? offset < 0 : offset > 0
  return inward ? Math.abs(offset) / scale : 0
}

function phaseLabel(phase: Phase) {
  if (phase === "standing") return "站姿"
  if (phase === "descending") return "下蹲"
  if (phase === "bottom") return "底部"
  if (phase === "ascending") return "起身"
  return "等待站姿"
}

function round(value: number) {
  return Math.round(value * 10) / 10
}

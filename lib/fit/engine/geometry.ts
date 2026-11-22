import type { Landmark } from "./pose"
import { visibility } from "./pose"

export type Point2 = { x: number; y: number }

/** normalized x/y 的 x 按宽高比校正，避免不同画幅比例导致角度/距离失真。 */
export function toPixel(point: Landmark, aspect: number): Point2 {
  return { x: point.x * (aspect > 0 ? aspect : 1), y: point.y }
}

export function distance(a: Point2, b: Point2) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function midpoint(a: Point2, b: Point2): Point2 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

/** 以 b 为顶点的夹角（度）。输入必须已经做过宽高比校正。 */
export function angleDeg(a: Point2, b: Point2, c: Point2) {
  const abx = a.x - b.x
  const aby = a.y - b.y
  const cbx = c.x - b.x
  const cby = c.y - b.y
  const dot = abx * cbx + aby * cby
  const mag = Math.hypot(abx, aby) * Math.hypot(cbx, cby)
  if (mag <= 1e-6) return Number.NaN
  const cosine = Math.min(1, Math.max(-1, dot / mag))
  return (Math.acos(cosine) * 180) / Math.PI
}

/** 躯干相对竖直方向的倾斜角（0 表示完全竖直）。 */
export function torsoLeanDeg(shoulder: Point2, hip: Point2) {
  const dx = shoulder.x - hip.x
  const dy = shoulder.y - hip.y
  if (Math.hypot(dx, dy) <= 1e-6) return Number.NaN
  return Math.abs((Math.atan2(Math.abs(dx), Math.abs(dy)) * 180) / Math.PI)
}

/** 点到直线 ab 的带符号距离，正负表示位于直线的哪一侧。 */
export function signedDistanceToLine(point: Point2, a: Point2, b: Point2) {
  const length = distance(a, b)
  if (length <= 1e-6) return Number.NaN
  const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x)
  return cross / length
}

/** 用肩宽 / 躯干长度粗略判断正面还是侧面。只用于选择可用指标，不作为精确视角识别。 */
export function shoulderSeparationRatio(left: Landmark | undefined, right: Landmark | undefined, hipMid: Point2, aspect: number) {
  if (!left || !right) return 0
  const separation = Math.abs(left.x - right.x) * (aspect > 0 ? aspect : 1)
  const shoulderMid = midpoint(toPixel(left, aspect), toPixel(right, aspect))
  const torso = distance(shoulderMid, hipMid)
  if (torso <= 1e-6) return 0
  return separation / torso
}

export function averageVisibility(points: Array<Landmark | undefined>) {
  if (points.length === 0) return 0
  return points.reduce((sum, point) => sum + visibility(point), 0) / points.length
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function scoreFromThresholds(value: number, thresholds: Array<[number, number]>) {
  for (const [limit, score] of thresholds) {
    if (value <= limit) return score
  }
  return thresholds[thresholds.length - 1]?.[1] ?? 0
}

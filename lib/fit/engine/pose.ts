/** MediaPipe Pose Landmarker 33 点命名映射。不要把业务逻辑建立在数组顺序上。 */

export type Landmark = {
  x: number
  y: number
  z?: number
  visibility?: number
  presence?: number
}

export const LANDMARK_INDEX = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
  leftHeel: 29,
  rightHeel: 30,
  leftFootIndex: 31,
  rightFootIndex: 32,
} as const

export type LandmarkName = keyof typeof LANDMARK_INDEX

export type PosePoints = Partial<Record<LandmarkName, Landmark>>

export function toPosePoints(landmarks: Landmark[]): PosePoints {
  const points: PosePoints = {}
  for (const [name, index] of Object.entries(LANDMARK_INDEX) as [LandmarkName, number][]) {
    const point = landmarks[index]
    if (point && isFinitePoint(point)) points[name] = point
  }
  return points
}

export function isFinitePoint(point: Landmark | undefined): point is Landmark {
  return Boolean(
    point &&
      Number.isFinite(point.x) &&
      Number.isFinite(point.y) &&
      point.x >= -0.5 &&
      point.x <= 1.5 &&
      point.y >= -0.5 &&
      point.y <= 1.5
  )
}

export function visibility(point: Landmark | undefined) {
  if (!point) return 0
  if (typeof point.visibility === "number" && Number.isFinite(point.visibility)) return point.visibility
  if (typeof point.presence === "number" && Number.isFinite(point.presence)) return point.presence
  return 0
}

export function visible(point: Landmark | undefined, threshold = 0.5) {
  return isFinitePoint(point) && visibility(point) >= threshold
}

export function allVisible(points: Array<Landmark | undefined>, threshold = 0.5) {
  return points.every((point) => visible(point, threshold))
}

/**
 * 自产的矢量动作模式示意。
 *
 * 这里不复制任何第三方动作图片或 GIF：每个模式是一组关节坐标关键帧，
 * 由 PatternDemo 用 SVG 循环播放，用来表达动作轨迹，不承诺器械与细节。
 */

export type ExercisePattern =
  | "squat"
  | "hinge"
  | "lunge"
  | "push"
  | "pull"
  | "curl"
  | "arms"
  | "cardio"
  | "plank"

export type Point = { x: number; y: number }

export type Joint = "head" | "shoulder" | "hip" | "knee" | "ankle" | "elbow" | "hand"

export type Pose = Record<Joint, Point> & {
  /** 侧视图里远端肢体的覆盖坐标；不填则按固定偏移生成。 */
  far?: Partial<Record<Joint, Point>>
}

export type PatternFrame = { at: number; pose: Pose }

export type PatternView = "side" | "front"

const JOINTS: Joint[] = ["head", "shoulder", "hip", "knee", "ankle", "elbow", "hand"]

const SIDE_BASE: Pose = {
  head: { x: 120, y: 44 },
  shoulder: { x: 118, y: 68 },
  hip: { x: 118, y: 118 },
  knee: { x: 120, y: 172 },
  ankle: { x: 120, y: 228 },
  elbow: { x: 126, y: 96 },
  hand: { x: 130, y: 128 },
}

const FRONT_BASE: Pose = {
  head: { x: 120, y: 78 },
  shoulder: { x: 120, y: 108 },
  hip: { x: 120, y: 166 },
  knee: { x: 120, y: 200 },
  ankle: { x: 120, y: 226 },
  elbow: { x: 102, y: 136 },
  hand: { x: 100, y: 166 },
}

function sideFrame(at: number, overrides: Partial<Pose>): PatternFrame {
  return { at, pose: { ...SIDE_BASE, ...overrides } }
}

function frontFrame(at: number, overrides: Partial<Pose>): PatternFrame {
  return { at, pose: { ...FRONT_BASE, ...overrides } }
}

export const PATTERNS: Record<
  ExercisePattern,
  { label: string; hint: string; view: PatternView; viewBox: string; frames: PatternFrame[] }
> = {
  squat: {
    label: "蹲起",
    hint: "下肢轨迹：屈髋屈膝，再站起推地",
    view: "side",
    viewBox: "88 26 80 210",
    frames: [
      sideFrame(0, {}),
      sideFrame(0.5, {
        head: { x: 114, y: 76 },
        shoulder: { x: 110, y: 98 },
        hip: { x: 104, y: 146 },
        knee: { x: 128, y: 184 },
        ankle: { x: 118, y: 228 },
        elbow: { x: 124, y: 126 },
        hand: { x: 150, y: 136 },
        far: {
          knee: { x: 138, y: 184 },
          ankle: { x: 128, y: 228 },
          elbow: { x: 116, y: 128 },
          hand: { x: 142, y: 138 },
        },
      }),
      sideFrame(1, {}),
    ],
  },
  hinge: {
    label: "髋铰链",
    hint: "髋向后，躯干前倾，再伸髋站直",
    view: "side",
    viewBox: "52 30 90 208",
    frames: [
      sideFrame(0, {}),
      sideFrame(0.5, {
        head: { x: 66, y: 68 },
        shoulder: { x: 74, y: 88 },
        hip: { x: 104, y: 126 },
        knee: { x: 110, y: 174 },
        ankle: { x: 120, y: 228 },
        elbow: { x: 70, y: 116 },
        hand: { x: 68, y: 148 },
        far: {
          knee: { x: 118, y: 174 },
          ankle: { x: 128, y: 228 },
          elbow: { x: 80, y: 118 },
          hand: { x: 78, y: 150 },
        },
      }),
      sideFrame(1, {}),
    ],
  },
  lunge: {
    label: "弓步",
    hint: "前后分腿，下蹲后前脚发力",
    view: "side",
    viewBox: "68 30 116 208",
    frames: [
      sideFrame(0, {}),
      sideFrame(0.5, {
        head: { x: 120, y: 78 },
        shoulder: { x: 118, y: 100 },
        hip: { x: 118, y: 148 },
        knee: { x: 96, y: 176 },
        ankle: { x: 82, y: 228 },
        elbow: { x: 128, y: 128 },
        hand: { x: 150, y: 142 },
        far: {
          knee: { x: 152, y: 176 },
          ankle: { x: 170, y: 228 },
          elbow: { x: 126, y: 130 },
          hand: { x: 146, y: 144 },
        },
      }),
      sideFrame(1, {}),
    ],
  },
  push: {
    label: "水平推",
    hint: "推类轨迹：屈肘下沉，再推起",
    view: "side",
    viewBox: "52 150 158 90",
    frames: [
      sideFrame(0, {
        head: { x: 66, y: 168 },
        shoulder: { x: 84, y: 176 },
        hip: { x: 128, y: 190 },
        knee: { x: 160, y: 202 },
        ankle: { x: 196, y: 228 },
        elbow: { x: 86, y: 202 },
        hand: { x: 84, y: 228 },
        far: {
          knee: { x: 160, y: 206 },
          ankle: { x: 196, y: 232 },
          elbow: { x: 96, y: 204 },
          hand: { x: 94, y: 228 },
        },
      }),
      sideFrame(0.5, {
        head: { x: 66, y: 180 },
        shoulder: { x: 84, y: 188 },
        hip: { x: 128, y: 202 },
        knee: { x: 160, y: 214 },
        ankle: { x: 196, y: 228 },
        elbow: { x: 106, y: 208 },
        hand: { x: 84, y: 228 },
        far: {
          knee: { x: 160, y: 218 },
          ankle: { x: 196, y: 232 },
          elbow: { x: 116, y: 210 },
          hand: { x: 94, y: 228 },
        },
      }),
      sideFrame(1, {
        head: { x: 66, y: 168 },
        shoulder: { x: 84, y: 176 },
        hip: { x: 128, y: 190 },
        knee: { x: 160, y: 202 },
        ankle: { x: 196, y: 228 },
        elbow: { x: 86, y: 202 },
        hand: { x: 84, y: 228 },
        far: {
          knee: { x: 160, y: 206 },
          ankle: { x: 196, y: 232 },
          elbow: { x: 96, y: 204 },
          hand: { x: 94, y: 228 },
        },
      }),
    ],
  },
  pull: {
    label: "垂直拉",
    hint: "拉类轨迹：沉肩屈肘，拉向身体",
    view: "front",
    viewBox: "80 28 80 200",
    frames: [
      frontFrame(0, {
        head: { x: 120, y: 68 },
        shoulder: { x: 120, y: 96 },
        hip: { x: 120, y: 150 },
        knee: { x: 118, y: 188 },
        ankle: { x: 118, y: 218 },
        elbow: { x: 102, y: 70 },
        hand: { x: 94, y: 42 },
      }),
      frontFrame(0.5, {
        head: { x: 120, y: 52 },
        shoulder: { x: 120, y: 80 },
        hip: { x: 120, y: 136 },
        knee: { x: 118, y: 174 },
        ankle: { x: 118, y: 204 },
        elbow: { x: 104, y: 64 },
        hand: { x: 94, y: 42 },
      }),
      frontFrame(1, {
        head: { x: 120, y: 68 },
        shoulder: { x: 120, y: 96 },
        hip: { x: 120, y: 150 },
        knee: { x: 118, y: 188 },
        ankle: { x: 118, y: 218 },
        elbow: { x: 102, y: 70 },
        hand: { x: 94, y: 42 },
      }),
    ],
  },
  curl: {
    label: "弯举",
    hint: "固定肘部，前臂向上弯起",
    view: "side",
    viewBox: "96 30 72 208",
    frames: [
      sideFrame(0, {}),
      sideFrame(0.5, {
        elbow: { x: 126, y: 96 },
        hand: { x: 148, y: 78 },
        far: { elbow: { x: 116, y: 98 }, hand: { x: 138, y: 80 } },
      }),
      sideFrame(1, {}),
    ],
  },
  arms: {
    label: "手臂上举",
    hint: "肩部带动手臂向外或向上抬起",
    view: "front",
    viewBox: "60 50 120 190",
    frames: [
      frontFrame(0, {}),
      frontFrame(0.5, {
        elbow: { x: 96, y: 120 },
        hand: { x: 76, y: 96 },
      }),
      frontFrame(1, {}),
    ],
  },
  cardio: {
    label: "开合",
    hint: "手脚同时打开，再回到并拢",
    view: "front",
    viewBox: "62 56 116 184",
    frames: [
      frontFrame(0, {
        head: { x: 120, y: 78 },
        hip: { x: 120, y: 166 },
        knee: { x: 116, y: 200 },
        ankle: { x: 114, y: 226 },
        elbow: { x: 102, y: 136 },
        hand: { x: 98, y: 164 },
      }),
      frontFrame(0.5, {
        head: { x: 120, y: 72 },
        shoulder: { x: 120, y: 104 },
        hip: { x: 120, y: 160 },
        knee: { x: 102, y: 196 },
        ankle: { x: 92, y: 222 },
        elbow: { x: 96, y: 110 },
        hand: { x: 78, y: 82 },
      }),
      frontFrame(1, {
        head: { x: 120, y: 78 },
        hip: { x: 120, y: 166 },
        knee: { x: 116, y: 200 },
        ankle: { x: 114, y: 226 },
        elbow: { x: 102, y: 136 },
        hand: { x: 98, y: 164 },
      }),
    ],
  },
  plank: {
    label: "平板",
    hint: "头肩髋踝成一条线，稳定呼吸",
    view: "side",
    viewBox: "52 148 156 84",
    frames: [
      sideFrame(0, {
        head: { x: 66, y: 166 },
        shoulder: { x: 84, y: 176 },
        hip: { x: 128, y: 184 },
        knee: { x: 160, y: 196 },
        ankle: { x: 192, y: 220 },
        elbow: { x: 84, y: 206 },
        hand: { x: 104, y: 210 },
      }),
      sideFrame(0.5, {
        head: { x: 66, y: 164 },
        shoulder: { x: 84, y: 174 },
        hip: { x: 128, y: 182 },
        knee: { x: 160, y: 194 },
        ankle: { x: 192, y: 218 },
        elbow: { x: 84, y: 204 },
        hand: { x: 104, y: 208 },
      }),
      sideFrame(1, {
        head: { x: 66, y: 166 },
        shoulder: { x: 84, y: 176 },
        hip: { x: 128, y: 184 },
        knee: { x: 160, y: 196 },
        ankle: { x: 192, y: 220 },
        elbow: { x: 84, y: 206 },
        hand: { x: 104, y: 210 },
      }),
    ],
  },
}

export const PATTERN_LABELS: Record<ExercisePattern, string> = Object.fromEntries(
  Object.entries(PATTERNS).map(([pattern, definition]) => [pattern, definition.label])
) as Record<ExercisePattern, string>

export function lerpPoint(left: Point, right: Point, t: number): Point {
  return { x: left.x + (right.x - left.x) * t, y: left.y + (right.y - left.y) * t }
}

function lerpPose(left: Pose, right: Pose, t: number): Pose {
  const pose = {} as Pose
  for (const joint of JOINTS) {
    pose[joint] = lerpPoint(left[joint], right[joint], t)
  }

  const farKeys = new Set([...Object.keys(left.far ?? {}), ...Object.keys(right.far ?? {})])
  if (farKeys.size > 0) {
    const far: Partial<Record<Joint, Point>> = {}
    for (const key of Array.from(farKeys)) {
      const joint = key as Joint
      const leftPoint = left.far?.[joint] ?? left[joint]
      const rightPoint = right.far?.[joint] ?? right[joint]
      far[joint] = lerpPoint(leftPoint, rightPoint, t)
    }
    pose.far = far
  }

  return pose
}

export function poseAt(pattern: ExercisePattern, t: number): Pose {
  const frames = PATTERNS[pattern].frames
  const progress = Math.min(0.999999, Math.max(0, t))
  let previous = frames[0]
  if (!previous) return SIDE_BASE

  for (let index = 1; index < frames.length; index += 1) {
    const frame = frames[index]
    if (!frame) break
    if (progress <= frame.at) {
      const span = frame.at - previous.at
      const local = span <= 0 ? 0 : (progress - previous.at) / span
      const eased = local * local * (3 - 2 * local)
      return lerpPose(previous.pose, frame.pose, eased)
    }
    previous = frame
  }

  return previous.pose
}

export function offsetPose(pose: Pose, dx: number, dy: number): Pose {
  const shifted = {} as Pose
  for (const joint of JOINTS) {
    shifted[joint] = { x: pose[joint].x + dx, y: pose[joint].y + dy }
  }
  return shifted
}

export function mirrorPose(pose: Pose, centerX = 120): Pose {
  const mirrored = {} as Pose
  for (const joint of JOINTS) {
    mirrored[joint] = { x: centerX * 2 - pose[joint].x, y: pose[joint].y }
  }
  return mirrored
}

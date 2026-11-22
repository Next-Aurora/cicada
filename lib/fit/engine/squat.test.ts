import { describe, expect, it } from "vitest"

import { type Landmark, toPosePoints } from "./pose"
import { createSquatEvaluator } from "./squat"

function landmark(x: number, y: number, visibility = 0.95): Landmark {
  return { x, y, z: 0, visibility }
}

/** 用髋-膝-踝几何生成目标膝角的侧面姿态。 */
function squatFrame(kneeAngle: number, torsoLean = 0): Landmark[] {
  const points = Array.from({ length: 33 }, () => landmark(0.5, 0.5))
  const theta = ((180 - kneeAngle) / 2) * (Math.PI / 180)
  const knee = { x: 0.5, y: 0.65 }
  const hip = { x: knee.x + Math.sin(theta) * 0.2, y: knee.y - Math.cos(theta) * 0.2 }
  const ankle = { x: knee.x + Math.sin(theta) * 0.2, y: knee.y + Math.cos(theta) * 0.2 }
  const lean = (torsoLean * Math.PI) / 180
  const shoulder = { x: hip.x + Math.sin(lean) * 0.2, y: hip.y - Math.cos(lean) * 0.2 }

  for (const index of [11, 12]) points[index] = landmark(shoulder.x, shoulder.y)
  for (const index of [23, 24]) points[index] = landmark(hip.x, hip.y)
  for (const index of [25, 26]) points[index] = landmark(knee.x, knee.y)
  for (const index of [27, 28]) points[index] = landmark(ankle.x, ankle.y)
  return points
}

describe("squat evaluator", () => {
  it("counts one complete rep after a full down-up path", () => {
    const evaluator = createSquatEvaluator()
    let timestamp = 0
    const feed = (angle: number, lean = 0, poseCount = 1) => {
      timestamp += 200
      return evaluator.evaluate({
        points: toPosePoints(squatFrame(angle, lean)),
        aspect: 1,
        timestamp,
        poseCount,
      })
    }

    feed(175)
    feed(140)
    feed(100)
    feed(140)
    const result = feed(170)

    expect(result.repCount).toBe(1)
    expect(result.repCompleted).toBe(true)
    expect(result.quality).not.toBeNull()
    expect(result.coverage).toBeGreaterThan(0.5)
    expect(result.feedback.map((item) => item.code)).not.toContain("squat-depth")
  })

  it("does not count a rep that never reaches the bottom", () => {
    const evaluator = createSquatEvaluator()
    let timestamp = 0
    const feed = (angle: number) => {
      timestamp += 40
      return evaluator.evaluate({
        points: toPosePoints(squatFrame(angle)),
        aspect: 1,
        timestamp,
        poseCount: 1,
      })
    }

    feed(175)
    feed(145)
    feed(150)
    const result = feed(175)
    expect(result.repCount).toBe(0)
  })

  it("marks shallow reps with a depth cue", () => {
    const evaluator = createSquatEvaluator()
    let timestamp = 0
    const feed = (angle: number) => {
      timestamp += 200
      return evaluator.evaluate({
        points: toPosePoints(squatFrame(angle)),
        aspect: 1,
        timestamp,
        poseCount: 1,
      })
    }

    feed(175)
    feed(145)
    feed(108)
    feed(130)
    const result = feed(170)
    expect(result.repCount).toBe(1)
    expect(result.feedback.map((item) => item.code)).toContain("squat-depth")
  })

  it("refuses to evaluate when more than one person is in frame", () => {
    const evaluator = createSquatEvaluator()
    const result = evaluator.evaluate({
      points: toPosePoints(squatFrame(170)),
      aspect: 1,
      timestamp: 100,
      poseCount: 2,
    })
    expect(result.assessability).toBe("NOT_ASSESSABLE")
    expect(result.repCount).toBe(0)
  })

  it("reports tracking lost when lower-body landmarks are missing", () => {
    const evaluator = createSquatEvaluator()
    const points = Array.from({ length: 33 }, () => landmark(0.5, 0.5, 0.1))
    const result = evaluator.evaluate({
      points: toPosePoints(points),
      aspect: 1,
      timestamp: 100,
      poseCount: 1,
    })
    expect(result.assessability).toBe("TRACKING_LOST")
  })
})

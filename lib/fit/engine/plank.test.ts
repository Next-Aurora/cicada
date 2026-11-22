import { describe, expect, it } from "vitest"

import { createPlankEvaluator } from "./plank"
import { type Landmark, toPosePoints } from "./pose"

function landmark(x: number, y: number, visibility = 0.95): Landmark {
  return { x, y, z: 0, visibility }
}

function plankFrame(hipY = 0.6, frontal = false): Landmark[] {
  const points = Array.from({ length: 33 }, () => landmark(0.5, 0.5))
  const shoulderX = frontal ? 0.3 : 0.5
  const shoulderRightX = frontal ? 0.7 : 0.5
  for (const index of [11]) points[index] = landmark(shoulderX, 0.4)
  for (const index of [12]) points[index] = landmark(shoulderRightX, 0.4)
  for (const index of [23]) points[index] = landmark(0.5, hipY)
  for (const index of [24]) points[index] = landmark(0.5, hipY)
  for (const index of [27]) points[index] = landmark(0.5, 0.8)
  for (const index of [28]) points[index] = landmark(0.5, 0.8)
  return points
}

describe("plank evaluator", () => {
  it("accumulates valid hold time while the body is aligned", () => {
    const evaluator = createPlankEvaluator()
    let result = evaluator.evaluate({
      points: toPosePoints(plankFrame()),
      aspect: 1,
      timestamp: 0,
      poseCount: 1,
    })
    for (let timestamp = 100; timestamp <= 1000; timestamp += 100) {
      result = evaluator.evaluate({
        points: toPosePoints(plankFrame()),
        aspect: 1,
        timestamp,
        poseCount: 1,
      })
    }
    expect(result.assessability).toBe("READY")
    expect(result.validHoldMs).toBeGreaterThanOrEqual(900)
    expect(result.quality).not.toBeNull()
  })

  it("emits a hip-sag cue after the posture is sustained", () => {
    const evaluator = createPlankEvaluator()
    let result = evaluator.evaluate({
      points: toPosePoints(plankFrame()),
      aspect: 1,
      timestamp: 0,
      poseCount: 1,
    })
    const feedback = new Set<string>()
    for (let timestamp = 100; timestamp <= 800; timestamp += 100) {
      result = evaluator.evaluate({
        points: toPosePoints(plankFrame(0.72)),
        aspect: 1,
        timestamp,
        poseCount: 1,
      })
      for (const item of result.feedback) feedback.add(item.code)
    }
    expect(feedback.has("plank-sag")).toBe(true)
  })

  it("rejects frontal view because alignment cannot be assessed", () => {
    const evaluator = createPlankEvaluator()
    const result = evaluator.evaluate({
      points: toPosePoints(plankFrame(0.6, true)),
      aspect: 1,
      timestamp: 100,
      poseCount: 1,
    })
    expect(result.assessability).toBe("NOT_ASSESSABLE")
  })

  it("pauses valid time during a long frame gap", () => {
    const evaluator = createPlankEvaluator()
    evaluator.evaluate({
      points: toPosePoints(plankFrame()),
      aspect: 1,
      timestamp: 0,
      poseCount: 1,
    })
    const result = evaluator.evaluate({
      points: toPosePoints(plankFrame()),
      aspect: 1,
      timestamp: 3000,
      poseCount: 1,
    })
    expect(result.assessability).toBe("DEGRADED")
    expect(result.validHoldMs).toBe(0)
    expect(result.interruptedMs).toBeGreaterThan(0)
  })
})

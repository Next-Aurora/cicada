import { describe, expect, it } from "vitest"

import { angleDeg, shoulderSeparationRatio, toPixel } from "./geometry"
import { type Landmark, toPosePoints } from "./pose"

function landmark(x: number, y: number, visibility = 0.95): Landmark {
  return { x, y, z: 0, visibility }
}

describe("geometry", () => {
  it("computes a right angle with aspect-corrected coordinates", () => {
    const angle = angleDeg({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 })
    expect(angle).toBeCloseTo(90, 5)
  })

  it("corrects normalized x by aspect ratio", () => {
    expect(toPixel({ x: 0.5, y: 0.5, visibility: 1 }, 2)).toEqual({ x: 1, y: 0.5 })
  })

  it("treats a shoulder line as frontal when it is wide relative to the torso", () => {
    const points = toPosePoints(
      Array.from({ length: 33 }, () => landmark(0.5, 0.5))
    )
    points.leftShoulder = landmark(0.25, 0.4)
    points.rightShoulder = landmark(0.75, 0.4)
    points.leftHip = landmark(0.45, 0.65)
    points.rightHip = landmark(0.55, 0.65)
    points.leftShoulder = points.leftShoulder
    const hipMid = { x: 0.5, y: 0.65 }
    expect(shoulderSeparationRatio(points.leftShoulder, points.rightShoulder, hipMid, 1)).toBeGreaterThan(1)
  })
})

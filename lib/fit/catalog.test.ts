import { describe, expect, it } from "vitest"

import { getExerciseSteps } from "./catalog-steps"
import { CATALOG_META, equipmentOptions, EXERCISES, filterExercises, getExercise } from "./exercises"
import { PATTERNS, poseAt } from "./pattern"

describe("fit catalog", () => {
  it("merges curated exercises with the dataset catalog", () => {
    expect(EXERCISES).toHaveLength(CATALOG_META.count + 5)
    expect(getExercise("squat")?.curated).toBe(true)
    expect(getExercise("plank")?.aiStatus).toBe("supported")
  })

  it("keeps every exercise id unique", () => {
    const ids = EXERCISES.map((exercise) => exercise.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("keeps ids URL-safe", () => {
    const unsafe = EXERCISES.filter((exercise) => !/^[a-z0-9-]+$/.test(exercise.id))
    expect(unsafe.map((exercise) => exercise.id)).toEqual([])
  })

  it("has Chinese step-by-step instructions for every dataset exercise", () => {
    const dataset = EXERCISES.filter((exercise) => !exercise.curated)
    expect(dataset).toHaveLength(CATALOG_META.count)

    const missing = dataset.filter((exercise) => (getExerciseSteps(exercise.id)?.zh.length ?? 0) === 0)
    expect(missing.map((exercise) => exercise.id)).toEqual([])
  })

  it("searches across Chinese labels as well as English names", () => {
    expect(filterExercises({ query: "哑铃" }).length).toBeGreaterThan(100)
    expect(filterExercises({ query: "胸大肌" }).length).toBeGreaterThan(0)
    expect(filterExercises({ query: "barbell", equipment: "barbell" }).length).toBeGreaterThan(0)
  })

  it("exposes sorted equipment facets", () => {
    const options = equipmentOptions()
    expect(options[0]?.value).toBe("body-weight")
    expect(options.some((option) => option.value === "dumbbell")).toBe(true)
  })

  it("maps common movements to demo patterns", () => {
    expect(getExercise("0025-barbell-bench-press")?.pattern).toBe("push")
    expect(getExercise("0032-barbell-deadlift")?.pattern).toBe("hinge")
    expect(getExercise("0043-barbell-full-squat")?.pattern).toBe("squat")
    expect(getExercise("0652-pull-up")?.pattern).toBe("pull")
    expect(getExercise("0294-dumbbell-biceps-curl")?.pattern).toBe("curl")
    expect(getExercise("0334-dumbbell-lateral-raise")?.pattern).toBe("arms")
    expect(getExercise("1160-burpee")?.pattern).toBe("cardio")

    const withPattern = EXERCISES.filter((exercise) => exercise.pattern)
    expect(withPattern.length).toBeGreaterThan(600)

    const invalid = EXERCISES.filter((exercise) => exercise.pattern && !(exercise.pattern in PATTERNS))
    expect(invalid.map((exercise) => exercise.id)).toEqual([])
  })

  it("keeps every pattern pose finite", () => {
    for (const pattern of Object.keys(PATTERNS) as Array<keyof typeof PATTERNS>) {
      const pose = poseAt(pattern, 0.5)
      for (const point of Object.values(pose)) {
        if (point && "x" in point) {
          expect(Number.isFinite(point.x)).toBe(true)
          expect(Number.isFinite(point.y)).toBe(true)
        }
      }
    }
  })
})

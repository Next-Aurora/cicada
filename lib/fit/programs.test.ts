import { describe, expect, it } from "vitest"

import { getExercise } from "./exercises"
import {
  FOLLOW_PROGRAMS,
  followProgramDurationSec,
  followProgramExercises,
  followProgramWorkCount,
  getFollowProgram,
} from "./programs"

describe("follow-along programs", () => {
  it("ships three distinct programs", () => {
    expect(FOLLOW_PROGRAMS).toHaveLength(3)
    expect(new Set(FOLLOW_PROGRAMS.map((program) => program.id)).size).toBe(3)
  })

  it("resolves every work segment to a real exercise", () => {
    for (const program of FOLLOW_PROGRAMS) {
      for (const segment of program.segments) {
        expect(segment.durationSec).toBeGreaterThan(0)
        if (segment.kind === "work") {
          expect(segment.exerciseId).toBeTruthy()
          expect(getExercise(segment.exerciseId)).toBeDefined()
        } else {
          expect(segment.exerciseId).toBeUndefined()
        }
      }
    }
  })

  it("starts and ends with work and keeps the total consistent", () => {
    for (const program of FOLLOW_PROGRAMS) {
      expect(program.segments[0]?.kind).toBe("work")
      expect(program.segments.at(-1)?.kind).toBe("work")

      const total = followProgramDurationSec(program)
      const summed = program.segments.reduce((sum, segment) => sum + segment.durationSec, 0)
      expect(total).toBe(summed)
      expect(total).toBeGreaterThan(60)
    }
  })

  it("builds a de-duplicated exercise list and work count", () => {
    for (const program of FOLLOW_PROGRAMS) {
      const exercises = followProgramExercises(program)
      expect(exercises.length).toBeGreaterThan(0)
      expect(new Set(exercises.map((exercise) => exercise.id)).size).toBe(exercises.length)
      expect(followProgramWorkCount(program)).toBe(
        program.segments.filter((segment) => segment.kind === "work").length
      )
    }
  })

  it("looks up programs by id", () => {
    expect(getFollowProgram("morning-7")?.title).toBe("晨间唤醒")
    expect(getFollowProgram("missing")).toBeUndefined()
  })
})

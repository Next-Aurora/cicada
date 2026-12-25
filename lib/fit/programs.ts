import { getExercise } from "./exercises"
import type { Difficulty, Exercise, ExerciseId, FollowProgram, FollowSegment } from "./types"

type Move = {
  exerciseId: ExerciseId
  durationSec: number
  targetReps?: number
  cue?: string
}

function circuit(programId: string, rounds: number, moves: Move[], restSeconds: number): FollowSegment[] {
  const segments: FollowSegment[] = []
  for (let round = 0; round < rounds; round += 1) {
    for (let index = 0; index < moves.length; index += 1) {
      const move = moves[index]
      if (!move) continue
      segments.push({
        id: `${programId}-${round}-${index}-work`,
        kind: "work",
        exerciseId: move.exerciseId,
        durationSec: move.durationSec,
        ...(move.targetReps ? { targetReps: move.targetReps } : {}),
        ...(move.cue ? { cue: move.cue } : {}),
      })

      const lastOfProgram = round === rounds - 1 && index === moves.length - 1
      if (!lastOfProgram) {
        segments.push({
          id: `${programId}-${round}-${index}-rest`,
          kind: "rest",
          durationSec: restSeconds,
        })
      }
    }
  }
  return segments
}

function program(
  id: string,
  title: string,
  description: string,
  level: Difficulty,
  accent: string,
  rounds: number,
  moves: Move[],
  restSeconds: number
): FollowProgram {
  return { id, title, description, level, accent, segments: circuit(id, rounds, moves, restSeconds) }
}

/** L1 跟练节目：只用已有动作，按时间推进，不接摄像头判定。 */
export const FOLLOW_PROGRAMS: FollowProgram[] = [
  program(
    "morning-7",
    "晨间唤醒",
    "从开合跳开始活动关节，再做一轮基础力量，把身体叫醒。",
    "beginner",
    "from-teal-500/15 to-cyan-400/10",
    2,
    [
      { exerciseId: "jumping-jack", durationSec: 30 },
      { exerciseId: "squat", durationSec: 30, targetReps: 12 },
      { exerciseId: "pushup", durationSec: 30 },
      { exerciseId: "lunge", durationSec: 30 },
      { exerciseId: "plank", durationSec: 30 },
    ],
    15
  ),
  program(
    "lower-9",
    "下肢力量",
    "深蹲和弓步为主的循环，组间留足休息，注意膝盖朝向脚尖。",
    "intermediate",
    "from-emerald-500/15 to-lime-400/10",
    2,
    [
      { exerciseId: "squat", durationSec: 45, targetReps: 15 },
      { exerciseId: "lunge", durationSec: 45 },
      { exerciseId: "plank", durationSec: 40 },
      { exerciseId: "pushup", durationSec: 30 },
      { exerciseId: "jumping-jack", durationSec: 30 },
    ],
    20
  ),
  program(
    "core-6",
    "核心稳定",
    "平板支撑和俯卧撑交替，配合开合跳保持心率，动作之间不抢节奏。",
    "beginner",
    "from-sky-500/15 to-indigo-400/10",
    2,
    [
      { exerciseId: "plank", durationSec: 40 },
      { exerciseId: "pushup", durationSec: 30 },
      { exerciseId: "lunge", durationSec: 30 },
      { exerciseId: "jumping-jack", durationSec: 30 },
    ],
    15
  ),
]

export function getFollowProgram(id: string | undefined) {
  if (!id) return undefined
  return FOLLOW_PROGRAMS.find((program) => program.id === id)
}

export function followProgramDurationSec(program: FollowProgram) {
  return program.segments.reduce((sum, segment) => sum + segment.durationSec, 0)
}

export function followProgramWorkCount(program: FollowProgram) {
  return program.segments.filter((segment) => segment.kind === "work").length
}

/** 按出现顺序去重，供课程卡展示动作名。 */
export function followProgramExercises(program: FollowProgram): Exercise[] {
  const seen = new Set<string>()
  const exercises: Exercise[] = []
  for (const segment of program.segments) {
    if (segment.kind !== "work" || !segment.exerciseId || seen.has(segment.exerciseId)) continue
    const exercise = getExercise(segment.exerciseId)
    if (!exercise) continue
    seen.add(segment.exerciseId)
    exercises.push(exercise)
  }
  return exercises
}

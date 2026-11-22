import { defaultTarget, getExercise } from "./exercises"
import type { Exercise, ExerciseId, WorkoutTemplate } from "./types"

export type TrainingPlanItem = {
  id: string
  exercise: Exercise
  sets: number
  targetReps?: number
  targetDuration?: number
  restSeconds: number
  aiEnabled: boolean
}

export type TrainingPlan = {
  title: string
  templateId?: string
  items: TrainingPlanItem[]
}

export function targetOf(item: TrainingPlanItem) {
  if (item.exercise.unit === "seconds") return item.targetDuration ?? defaultTarget(item.exercise)
  return item.targetReps ?? defaultTarget(item.exercise)
}

export function planFromTemplate(template: WorkoutTemplate): TrainingPlan {
  return {
    title: template.name,
    templateId: template.id,
    items: template.items.flatMap((item) => {
      const exercise = getExercise(item.exerciseId)
      if (!exercise) return []
      return [
        {
          id: item.id,
          exercise,
          sets: Math.max(1, item.sets),
          targetReps: item.targetReps,
          targetDuration: item.targetDuration,
          restSeconds: Math.max(0, item.restSeconds),
          aiEnabled: item.aiEnabled,
        },
      ]
    }),
  }
}

export function planFromExercise(exerciseId: ExerciseId): TrainingPlan | null {
  const exercise = getExercise(exerciseId)
  if (!exercise) return null
  return {
    title: `${exercise.name} · 自由训练`,
    items: [
      {
        id: `free_${exercise.id}`,
        exercise,
        sets: exercise.defaultSets,
        targetReps: exercise.unit === "reps" ? exercise.defaultReps : undefined,
        targetDuration: exercise.unit === "seconds" ? exercise.defaultDuration : undefined,
        restSeconds: exercise.restSeconds,
        aiEnabled: exercise.aiStatus === "supported",
      },
    ],
  }
}

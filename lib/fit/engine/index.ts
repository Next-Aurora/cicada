import { createPlankEvaluator } from "./plank"
import { createSquatEvaluator } from "./squat"
import type { Evaluator } from "./types"
import type { ExerciseId } from "../types"

/** 只有通过验收的动作才有评估器；其余动作必须走手动模式。 */
export function createEvaluator(exerciseId: ExerciseId): Evaluator | null {
  if (exerciseId === "squat") return createSquatEvaluator()
  if (exerciseId === "plank") return createPlankEvaluator()
  return null
}

export type { EvaluateInput, Evaluator, FrameEvaluation, FeedbackSignal, Assessability } from "./types"
export { FeedbackDecider } from "./feedback"
export { toPosePoints } from "./pose"

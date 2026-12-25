import { createPlankEvaluator } from "./plank"
import { createSquatEvaluator } from "./squat"
import type { Evaluator } from "./types"

/** 只有通过验收的动作才有评估器；其余动作必须走手动模式。 */
const EVALUATORS: Record<string, () => Evaluator> = {
  squat: createSquatEvaluator,
  plank: createPlankEvaluator,
}

export function createEvaluator(exerciseId: string): Evaluator | null {
  const factory = EVALUATORS[exerciseId]
  return factory ? factory() : null
}

export function supportsAutoCount(exerciseId: string) {
  return exerciseId in EVALUATORS
}

export type { EvaluateInput, Evaluator, FrameEvaluation, FeedbackSignal, Assessability } from "./types"
export { FeedbackDecider } from "./feedback"
export { toPosePoints } from "./pose"

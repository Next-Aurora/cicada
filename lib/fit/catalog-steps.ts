import steps from "./catalog/steps.json"

export type LocalizedSteps = {
  zh: string[]
  en: string[]
}

const STEP_MAP = steps as Record<string, LocalizedSteps>

/** 按动作 key 取中英文分步说明；手写动作直接用 Exercise.steps。 */
export function getExerciseSteps(id: string): LocalizedSteps | undefined {
  return STEP_MAP[id]
}

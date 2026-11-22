import type { FeedbackSignal } from "./types"

/** 规则命中后的最终决策：冷却、去重和优先级。冷却不能替代持续时长判断。 */
export class FeedbackDecider {
  private lastAccepted = new Map<string, number>()

  constructor(private cooldownMs = 5000) {}

  decide(signals: FeedbackSignal[], timestamp: number) {
    const accepted: FeedbackSignal[] = []
    for (const signal of signals) {
      const last = this.lastAccepted.get(signal.code) ?? Number.NEGATIVE_INFINITY
      if (timestamp - last < this.cooldownMs) continue
      this.lastAccepted.set(signal.code, timestamp)
      accepted.push(signal)
    }
    return accepted
  }

  reset() {
    this.lastAccepted.clear()
  }
}

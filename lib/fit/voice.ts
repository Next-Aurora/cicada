export type VoiceOptions = {
  rate?: number
  lang?: string
  priority?: number
}

/** 浏览器 TTS 包装。不可用时返回 false，由 UI 显示文字反馈。 */
export class VoiceCoach {
  private lastByCode = new Map<string, number>()
  private enabled = false
  private rate = 1

  constructor(private cooldownMs = 4500) {}

  get supported() {
    return typeof window !== "undefined" && "speechSynthesis" in window
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) this.stop()
  }

  setRate(rate: number) {
    this.rate = Math.min(1.8, Math.max(0.6, rate))
  }

  /** code 用于冷却；message 是实际播报文本。 */
  speak(code: string, message: string, options: VoiceOptions = {}) {
    if (!this.enabled || !this.supported) return false
    const now = Date.now()
    const last = this.lastByCode.get(code) ?? Number.NEGATIVE_INFINITY
    if (now - last < this.cooldownMs) return false
    this.lastByCode.set(code, now)

    try {
      const synthesis = window.speechSynthesis
      // 只保留一条当前提示，避免语音队列堆积。
      synthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(message)
      utterance.lang = options.lang ?? "zh-CN"
      utterance.rate = options.rate ?? this.rate
      const voice = pickChineseVoice(synthesis)
      if (voice) utterance.voice = voice
      synthesis.speak(utterance)
      return true
    } catch {
      return false
    }
  }

  stop() {
    if (!this.supported) return
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore
    }
  }

  reset() {
    this.lastByCode.clear()
  }
}

function pickChineseVoice(synthesis: SpeechSynthesis) {
  const voices = synthesis.getVoices()
  return voices.find((voice) => voice.lang.toLowerCase().startsWith("zh")) ?? null
}

export function chineseVoiceAvailable() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false
  return window.speechSynthesis.getVoices().some((voice) => voice.lang.toLowerCase().startsWith("zh"))
}

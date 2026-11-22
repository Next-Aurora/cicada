type Sample = { durationMs: number; completedAt: number }

export type MetricsSnapshot = {
  avg: number
  p95: number
  fps: number
  samples: number
}

/** 滚动推理性能统计。FPS 是完成推理数 / 实际时间跨度，不代表摄像头帧率。 */
export class RollingMetrics {
  private samples: Sample[] = []

  add(durationMs: number, completedAt = performance.now()) {
    if (!Number.isFinite(durationMs) || durationMs < 0 || !Number.isFinite(completedAt)) return
    this.samples.push({ durationMs, completedAt })
    if (this.samples.length > 180) this.samples.shift()
  }

  snapshot(): MetricsSnapshot {
    const durations = this.samples.map((sample) => sample.durationMs).sort((a, b) => a - b)
    const first = this.samples[0]?.completedAt
    const last = this.samples[this.samples.length - 1]?.completedAt
    const spanSeconds = first !== undefined && last !== undefined ? (last - first) / 1000 : 0
    const avg = durations.length ? durations.reduce((sum, value) => sum + value, 0) / durations.length : 0
    const p95 = durations.length
      ? durations[Math.min(durations.length - 1, Math.ceil(durations.length * 0.95) - 1)] ?? 0
      : 0
    return {
      avg,
      p95,
      fps: spanSeconds > 0 ? (this.samples.length - 1) / spanSeconds : 0,
      samples: this.samples.length,
    }
  }

  reset() {
    this.samples = []
  }
}

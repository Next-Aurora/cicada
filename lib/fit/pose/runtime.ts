import type { Landmark } from "../engine/pose"
import { type MetricsSnapshot, RollingMetrics } from "../metrics"
import type { Delegate, PoseFrame, WorkerMessage, WorkerResponse } from "./types"

export const POSE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"
export const POSE_WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm"

export type RuntimeStatus = "idle" | "camera" | "loading" | "ready" | "error"

export type Notice = { kind: "good" | "warn" | "bad"; text: string }

export type RuntimeCallbacks = {
  onStatus: (status: RuntimeStatus, detail?: { message?: string; delegate?: Delegate }) => void
  onFrame: (frame: PoseFrame) => void
  onMetrics?: (metrics: MetricsSnapshot) => void
  onError: (message: string) => void
  onNotice?: (notice: Notice) => void
  onDevices?: (devices: MediaDeviceInfo[]) => void
  /** 上次记住的摄像头已不可用，已回退到默认摄像头，调用方应清掉本地记录。 */
  onDeviceReset?: () => void
}

function describeCameraError(error: unknown) {
  const name = error instanceof Error ? error.name : ""
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "摄像头权限被拒绝。请在浏览器地址栏允许摄像头，或先用“不使用摄像头，手动开始”。"
  }
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") {
    return "没有找到可用的摄像头。接上摄像头后重试，或先用“不使用摄像头，手动开始”。"
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "摄像头被其他程序占用。关掉占用它的应用后重试，或先用手动模式。"
  }
  if (error instanceof Error && error.message) return error.message
  return "无法访问摄像头"
}

type PendingFrame = {
  bitmap: ImageBitmap
  frameId: number
  timestamp: number
  generation: number
}

const CONNECTIONS: Array<[number, number]> = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [27, 29],
  [29, 31],
  [27, 31],
  [24, 26],
  [26, 28],
  [28, 30],
  [30, 32],
  [28, 32],
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 7],
  [0, 4],
  [4, 5],
  [5, 6],
  [6, 8],
  [9, 10],
]

/** 浏览器端姿态运行时：摄像头、Worker、帧调度、Canvas 绘制。UI 只消费低频结果。 */
export class PoseRuntime {
  private worker: Worker | null = null
  private stream: MediaStream | null = null
  private frameCallbackId: number | null = null
  private rafId: number | null = null
  private loopActive = false
  private loopToken = 0
  private startToken = 0
  private workerReady = false
  private busy = false
  private pending: PendingFrame | null = null
  private generation = 0
  private frameId = 0
  private lastVideoTime = -1
  private metrics = new RollingMetrics()
  private lastMetricsAt = 0
  private disposed = false
  private initTimer: ReturnType<typeof setTimeout> | null = null

  constructor(
    private video: HTMLVideoElement,
    private canvas: HTMLCanvasElement,
    private callbacks: RuntimeCallbacks
  ) {}

  get statusGeneration() {
    return this.generation
  }

  async start(config: { deviceId?: string; delegate: Delegate; numPoses: number }) {
    this.stop()
    this.disposed = false
    const token = ++this.startToken
    const generation = ++this.generation
    this.callbacks.onStatus("camera")
    this.callbacks.onNotice?.({ kind: "warn", text: "正在请求摄像头权限…" })

    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("当前浏览器不支持摄像头 API")
      const requestStream = (deviceId?: string) =>
        navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            deviceId: deviceId ? { exact: deviceId } : undefined,
            facingMode: deviceId ? undefined : { ideal: "user" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30, max: 30 },
          },
        })

      let stream: MediaStream
      let usedFallback = false
      try {
        stream = await requestStream(config.deviceId)
      } catch (error) {
        // 记住的摄像头被拔掉或换了机器时，回退到默认摄像头而不是直接报错。
        if (!config.deviceId) throw error
        stream = await requestStream()
        usedFallback = true
      }

      if (token !== this.startToken || generation !== this.generation) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      this.stream = stream
      this.video.srcObject = stream
      await this.video.play()

      if (token !== this.startToken || generation !== this.generation) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      const devices = await navigator.mediaDevices.enumerateDevices()
      if (token !== this.startToken || generation !== this.generation) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      this.callbacks.onDevices?.(devices.filter((device) => device.kind === "videoinput"))
      if (usedFallback) {
        this.callbacks.onDeviceReset?.()
        this.callbacks.onNotice?.({ kind: "warn", text: "上次用的摄像头不可用，已切换到默认摄像头" })
      }
      if (usedFallback) {
        this.callbacks.onDeviceReset?.()
        this.callbacks.onNotice?.({ kind: "warn", text: "上次用的摄像头不可用，已切换到默认摄像头" })
      }

      this.callbacks.onStatus("loading")
      const worker = new Worker(new URL("../../../workers/fit-pose.worker.ts", import.meta.url), {
        type: "module",
      })
      this.worker = worker
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.onWorkerMessage(worker, event.data)
      worker.onerror = (event) => {
        if (this.worker !== worker) return
        this.callbacks.onError(event.message || "推理 Worker 运行失败")
        this.stop()
      }

      const message: WorkerMessage = {
        type: "init",
        delegate: config.delegate,
        numPoses: config.numPoses,
        modelUrl: POSE_MODEL_URL,
        wasmUrl: POSE_WASM_URL,
        generation,
      }
      worker.postMessage(message)

      this.lastVideoTime = -1
      this.startLoop(generation)

      if (this.initTimer) clearTimeout(this.initTimer)
      this.initTimer = setTimeout(() => {
        if (this.workerReady || generation !== this.generation) return
        this.callbacks.onError("识别模型加载超时。可以重试，或先用“不使用摄像头，手动开始”。")
      }, 25000)

      const track = stream.getVideoTracks()[0]
      track?.addEventListener("mute", () => {
        if (generation === this.generation) {
          this.callbacks.onNotice?.({ kind: "warn", text: "摄像头暂时无画面，正在等待恢复" })
        }
      })
      track?.addEventListener("unmute", () => {
        if (generation === this.generation) {
          this.lastVideoTime = -1
          this.callbacks.onNotice?.({ kind: "good", text: "摄像头画面已恢复" })
        }
      })
      track?.addEventListener("ended", () => {
        if (generation !== this.generation) return
        this.callbacks.onError("摄像头连接已断开，请重新连接")
        this.stop()
      })
    } catch (error) {
      if (token !== this.startToken) return
      this.stop()
      const message = describeCameraError(error)
      this.callbacks.onStatus("error", { message })
      this.callbacks.onError(message)
    }
  }

  stop() {
    this.startToken += 1
    this.generation += 1
    this.workerReady = false
    if (this.initTimer) {
      clearTimeout(this.initTimer)
      this.initTimer = null
    }
    this.stopLoop()
    if (this.worker) {
      try {
        this.worker.postMessage({ type: "dispose" } satisfies WorkerMessage)
      } catch {
        // ignore
      }
      this.worker.terminate()
      this.worker = null
    }
    this.stream?.getTracks().forEach((track) => track.stop())
    this.stream = null
    if (this.video) this.video.srcObject = null
    this.metrics.reset()
    this.busy = false
    this.callbacks.onStatus("idle")
  }

  dispose() {
    this.disposed = true
    this.stop()
  }

  resetMetrics() {
    this.metrics.reset()
    this.callbacks.onMetrics?.(this.metrics.snapshot())
  }

  draw(landmarks: Landmark[][], showSkeleton: boolean) {
    const canvas = this.canvas
    const video = this.video
    if (!canvas || !video) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const width = video.videoWidth || canvas.width
    const height = video.videoHeight || canvas.height
    if (width <= 0 || height <= 0) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.clearRect(0, 0, width, height)
    if (!showSkeleton) return

    const lineWidth = Math.max(2, width / 360)
    for (const pose of landmarks) {
      ctx.lineWidth = lineWidth
      ctx.lineCap = "round"
      ctx.strokeStyle = "#2dd4bf"
      ctx.shadowColor = "rgba(45,212,191,.35)"
      ctx.shadowBlur = 8
      for (const [a, b] of CONNECTIONS) {
        const p = pose[a]
        const q = pose[b]
        if (!p || !q || (p.visibility ?? 1) <= 0.35 || (q.visibility ?? 1) <= 0.35) continue
        ctx.beginPath()
        ctx.moveTo(p.x * width, p.y * height)
        ctx.lineTo(q.x * width, q.y * height)
        ctx.stroke()
      }
      ctx.shadowBlur = 0
      for (const point of pose) {
        if ((point.visibility ?? 1) < 0.35) continue
        ctx.beginPath()
        ctx.arc(point.x * width, point.y * height, Math.max(2.5, width / 190), 0, Math.PI * 2)
        ctx.fillStyle = "#ecfeff"
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = "#0f766e"
        ctx.stroke()
      }
    }
  }

  clearCanvas() {
    const ctx = this.canvas?.getContext("2d")
    if (ctx) ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private onWorkerMessage(worker: Worker, message: WorkerResponse) {
    if (this.worker !== worker) return
    if (message.type === "status") {
      if (message.status === "loading") {
        this.workerReady = false
        this.callbacks.onStatus("loading", { message: message.message })
      } else if (message.status === "ready") {
        this.workerReady = true
        if (this.initTimer) {
          clearTimeout(this.initTimer)
          this.initTimer = null
        }
        this.callbacks.onStatus("ready", { delegate: message.delegate })
        this.callbacks.onNotice?.({
          kind: "good",
          text: message.delegate === "GPU" ? "姿态模型已就绪 · GPU 推理" : "姿态模型已就绪 · CPU/WASM 推理",
        })
        this.dispatchFrame()
      } else if (message.status === "error") {
        this.workerReady = false
        this.callbacks.onError("姿态模型初始化失败")
      }
      return
    }

    if (message.type === "error") {
      this.busy = false
      this.workerReady = false
      this.pending?.bitmap.close()
      this.pending = null
      this.callbacks.onError(message.message)
      this.stop()
      return
    }

    if (message.type === "result") {
      this.busy = false
      const frame = message.frame
      if (frame.cameraGeneration !== this.generation) {
        this.dispatchFrame()
        return
      }
      this.metrics.add(frame.inferenceMs)
      const now = performance.now()
      if (now - this.lastMetricsAt > 500) {
        this.lastMetricsAt = now
        this.callbacks.onMetrics?.(this.metrics.snapshot())
      }
      this.callbacks.onFrame(frame)
      this.dispatchFrame()
    }
  }

  private dispatchFrame() {
    if (this.busy || !this.pending || !this.workerReady || !this.worker) return
    const next = this.pending
    this.pending = null
    if (next.generation !== this.generation) {
      next.bitmap.close()
      return
    }
    this.busy = true
    try {
      this.worker.postMessage(
        { type: "frame", bitmap: next.bitmap, frameId: next.frameId, timestamp: next.timestamp, generation: next.generation } satisfies WorkerMessage,
        [next.bitmap]
      )
    } catch (error) {
      this.busy = false
      next.bitmap.close()
      this.callbacks.onError(error instanceof Error ? error.message : "无法向 Worker 发送视频帧")
    }
  }

  private startLoop(generation: number) {
    this.loopActive = true
    const token = ++this.loopToken
    const video = this.video as HTMLVideoElement & {
      requestVideoFrameCallback?: (callback: (now: number, metadata: { mediaTime: number }) => void) => number
    }

    const schedule = () => {
      if (!this.loopActive || token !== this.loopToken) return
      if (video.requestVideoFrameCallback) {
        this.frameCallbackId = video.requestVideoFrameCallback((time) => this.processFrame(time, video.currentTime, token, generation))
      } else {
        this.rafId = requestAnimationFrame((time) => this.processFrame(time, video.currentTime, token, generation))
      }
    }

    schedule()
  }

  private processFrame(_now: number, mediaTime: number, token: number, generation: number) {
    if (!this.loopActive || token !== this.loopToken || generation !== this.generation) return
    const video = this.video
    if (this.workerReady && video.readyState >= 2 && mediaTime !== this.lastVideoTime) {
      this.lastVideoTime = mediaTime
      void this.capture(video, token, generation)
    }
    this.scheduleNext(token, generation)
  }

  private scheduleNext(token: number, generation: number) {
    if (!this.loopActive || token !== this.loopToken || generation !== this.generation) return
    const video = this.video as HTMLVideoElement & {
      requestVideoFrameCallback?: (callback: (now: number, metadata: { mediaTime: number }) => void) => number
    }
    if (video.requestVideoFrameCallback) {
      this.frameCallbackId = video.requestVideoFrameCallback((time) =>
        this.processFrame(time, video.currentTime, token, generation)
      )
    } else {
      this.rafId = requestAnimationFrame((time) => this.processFrame(time, video.currentTime, token, generation))
    }
  }

  private async capture(video: HTMLVideoElement, token: number, generation: number) {
    let bitmap: ImageBitmap | null = null
    try {
      bitmap = await createImageBitmap(video)
      if (!this.loopActive || token !== this.loopToken || generation !== this.generation) {
        bitmap.close()
        return
      }
      const item: PendingFrame = {
        bitmap,
        frameId: ++this.frameId,
        timestamp: performance.now(),
        generation,
      }
      bitmap = null
      if (this.busy) {
        this.pending?.bitmap.close()
        this.pending = item
      } else {
        this.pending = item
        this.dispatchFrame()
      }
    } catch {
      bitmap?.close()
      if (this.loopActive && token === this.loopToken) {
        this.callbacks.onNotice?.({ kind: "warn", text: "视频帧暂时不可用，正在等待下一帧" })
      }
    }
  }

  private stopLoop() {
    this.loopActive = false
    this.loopToken += 1
    const video = this.video as HTMLVideoElement & { cancelVideoFrameCallback?: (id: number) => void }
    if (this.frameCallbackId !== null && video.cancelVideoFrameCallback) {
      video.cancelVideoFrameCallback(this.frameCallbackId)
    }
    if (this.rafId !== null) cancelAnimationFrame(this.rafId)
    this.frameCallbackId = null
    this.rafId = null
    this.pending?.bitmap.close()
    this.pending = null
    this.busy = false
    this.lastVideoTime = -1
  }
}

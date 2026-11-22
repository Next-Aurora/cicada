/// <reference lib="webworker" />
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision"

import type { Landmark } from "../lib/fit/engine/pose"
import type { Delegate, WorkerMessage, WorkerResponse } from "../lib/fit/pose/types"

declare const self: DedicatedWorkerGlobalScope

let landmarker: PoseLandmarker | null = null
let activeGeneration = -1
let lastTimestamp = -1
let activeDelegate: Delegate = "CPU"
let initToken = 0
let disposed = false

const send = (message: WorkerResponse) => self.postMessage(message)
const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error || "未知错误"))

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const message = event.data

  if (message.type === "dispose") {
    disposed = true
    initToken += 1
    landmarker?.close()
    landmarker = null
    activeGeneration = -1
    lastTimestamp = -1
    send({ type: "status", status: "idle" })
    return
  }

  if (message.type === "init") {
    disposed = false
    const token = ++initToken
    landmarker?.close()
    landmarker = null
    activeGeneration = -1
    lastTimestamp = -1
    send({ type: "status", status: "loading", message: "正在初始化本地姿态模型…" })
    try {
      const vision = await FilesetResolver.forVisionTasks(message.wasmUrl)
      if (disposed || token !== initToken) return

      const create = (delegate: Delegate) =>
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: message.modelUrl, delegate },
          runningMode: "VIDEO",
          numPoses: message.numPoses,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })

      let created: PoseLandmarker
      let selectedDelegate = message.delegate
      try {
        created = await create(message.delegate)
      } catch (error) {
        if (message.delegate !== "GPU") throw error
        if (disposed || token !== initToken) return
        send({ type: "status", status: "loading", message: "GPU 初始化失败，正在回退 CPU/WASM…" })
        created = await create("CPU")
        selectedDelegate = "CPU"
      }

      if (disposed || token !== initToken) {
        created.close()
        return
      }

      landmarker = created
      activeGeneration = message.generation
      activeDelegate = selectedDelegate
      lastTimestamp = -1
      send({ type: "status", status: "ready", delegate: activeDelegate })
    } catch (error) {
      if (disposed || token !== initToken) return
      landmarker?.close()
      landmarker = null
      activeGeneration = -1
      send({ type: "error", message: errorMessage(error) })
      send({ type: "status", status: "error" })
    }
    return
  }

  if (message.type === "frame") {
    const { bitmap, frameId, timestamp, generation } = message
    try {
      if (disposed || !landmarker || generation !== activeGeneration) return
      // MediaPipe VIDEO 模式要求时间戳单调递增。
      const safeTimestamp = lastTimestamp < 0 ? timestamp : Math.max(timestamp, lastTimestamp + 0.001)
      lastTimestamp = safeTimestamp
      const started = performance.now()
      const result = landmarker.detectForVideo(bitmap, safeTimestamp)
      const inferenceMs = performance.now() - started
      const landmarks = (result.landmarks ?? []) as Landmark[][]
      send({
        type: "result",
        frame: {
          frameId,
          cameraGeneration: generation,
          timestamp: safeTimestamp,
          inferenceMs,
          landmarks,
          poseCount: landmarks.length,
          delegate: activeDelegate,
        },
      })
    } catch (error) {
      send({ type: "error", message: `推理失败：${errorMessage(error)}` })
    } finally {
      bitmap.close()
    }
  }
}

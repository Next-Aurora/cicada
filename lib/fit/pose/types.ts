import type { Landmark } from "../engine/pose"

export type Delegate = "CPU" | "GPU"

export type WorkerStatus = "idle" | "loading" | "ready" | "error"

export type PoseFrame = {
  frameId: number
  cameraGeneration: number
  timestamp: number
  inferenceMs: number
  landmarks: Landmark[][]
  poseCount: number
  delegate: Delegate
}

export type WorkerMessage =
  | { type: "init"; delegate: Delegate; numPoses: number; modelUrl: string; wasmUrl: string; generation: number }
  | { type: "frame"; bitmap: ImageBitmap; frameId: number; timestamp: number; generation: number }
  | { type: "dispose" }

export type WorkerResponse =
  | { type: "status"; status: WorkerStatus; message?: string; delegate?: Delegate }
  | { type: "result"; frame: PoseFrame }
  | { type: "error"; message: string }

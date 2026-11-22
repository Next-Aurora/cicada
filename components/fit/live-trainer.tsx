"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  Activity,
  Camera,
  Check,
  CirclePause,
  CirclePlay,
  Flag,
  Loader2,
  SkipForward,
  Sparkles,
  Timer,
  VideoOff,
  Volume2,
  X,
} from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatClock } from "@/lib/fit/date"
import { createEvaluator, type Evaluator, FeedbackDecider, type FrameEvaluation, toPosePoints } from "@/lib/fit/engine"
import type { MetricsSnapshot } from "@/lib/fit/metrics"
import { type Notice, PoseRuntime, type RuntimeStatus } from "@/lib/fit/pose/runtime"
import type { Delegate, PoseFrame } from "@/lib/fit/pose/types"
import { uid } from "@/lib/fit/store"
import { targetOf, type TrainingPlan } from "@/lib/fit/training"
import {
  ENGINE_VERSION,
  type FeedbackEvent,
  POSE_MODEL_NAME,
  type SessionRecord,
  type SessionSource,
  type SetResult,
} from "@/lib/fit/types"
import { VoiceCoach } from "@/lib/fit/voice"
import { cn } from "@/lib/utils"

type Props = {
  plan: TrainingPlan
  onFinish: (session: SessionRecord) => void
  onExit: () => void
}

type Stage = "prep" | "active" | "rest"
type PendingAction =
  | { kind: "set"; itemIndex: number; setNumber: number }
  | { kind: "item"; itemIndex: number; setNumber: number }
  | { kind: "finish" }

const ASSESSABILITY_LABELS: Record<FrameEvaluation["assessability"], string> = {
  READY: "可评估",
  DEGRADED: "部分可评估",
  NOT_ASSESSABLE: "不可评估",
  TRACKING_LOST: "等待人体",
}

export function LiveTrainer({ plan, onFinish, onExit }: Props) {
  const { data, updateSettings } = useFitData()
  const settings = data.settings

  const [stage, setStage] = useState<Stage>("prep")
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>("idle")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState<Notice>({ kind: "good", text: "准备就绪 · 视频仅在本机处理" })
  const [delegate, setDelegate] = useState<Delegate>("CPU")
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [deviceId, setDeviceId] = useState(settings.lastDeviceId)
  const [starting, setStarting] = useState(false)
  const [itemIndex, setItemIndex] = useState(0)
  const [setNumber, setSetNumber] = useState(1)
  const [reps, setReps] = useState(0)
  const [validHoldMs, setValidHoldMs] = useState(0)
  const [manualElapsed, setManualElapsed] = useState(0)
  const [snapshot, setSnapshot] = useState<FrameEvaluation | null>(null)
  const [poseCount, setPoseCount] = useState(0)
  const [metrics, setMetrics] = useState<MetricsSnapshot>({ avg: 0, p95: 0, fps: 0, samples: 0 })
  const [useAi, setUseAi] = useState(false)
  const [paused, setPaused] = useState(false)
  const [restLeft, setRestLeft] = useState(0)
  const [completedSets, setCompletedSets] = useState<SetResult[]>([])
  const [feedbackLog, setFeedbackLog] = useState<FeedbackEvent[]>([])

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const runtimeRef = useRef<PoseRuntime | null>(null)
  const evaluatorRef = useRef<Evaluator | null>(null)
  const deciderRef = useRef(new FeedbackDecider())
  const voiceRef = useRef(new VoiceCoach())
  const settingsRef = useRef(settings)
  const planRef = useRef(plan)
  const stageRef = useRef<Stage>(stage)
  const pausedRef = useRef(false)
  const pauseStartedRef = useRef<number | null>(null)
  const itemIndexRef = useRef(0)
  const setNumberRef = useRef(1)
  const useAiRef = useRef(false)
  const repsRef = useRef(0)
  const validHoldMsRef = useRef(0)
  const manualElapsedRef = useRef(0)
  const targetRef = useRef(0)
  const setStartedAtRef = useRef(0)
  const sessionStartedAtRef = useRef(0)
  const completingRef = useRef(false)
  const pendingRef = useRef<PendingAction | null>(null)
  const qualitySumRef = useRef(0)
  const qualityCountRef = useRef(0)
  const coverageRef = useRef(0)
  const lastSnapshotRef = useRef<FrameEvaluation | null>(null)
  const setFeedbackRef = useRef<FeedbackEvent[]>([])
  const completedSetsRef = useRef<SetResult[]>([])
  const delegateRef = useRef<Delegate>("CPU")
  const autoStartRef = useRef(false)
  const forceManualRef = useRef(false)
  const completeSetRef = useRef<() => void>(() => {})
  const advanceRef = useRef<() => void>(() => {})
  const finishSessionRef = useRef<() => void>(() => {})

  const currentItem = plan.items[itemIndex]
  const exercise = currentItem?.exercise
  const target = currentItem ? targetOf(currentItem) : 0
  const totalSets = useMemo(() => plan.items.reduce((sum, item) => sum + item.sets, 0), [plan.items])
  const completedCount = plan.items.slice(0, itemIndex).reduce((sum, item) => sum + item.sets, 0) + (setNumber - 1)
  const progress = totalSets > 0 ? Math.min(100, Math.round((completedCount / totalSets) * 100)) : 0
  const isSeconds = exercise?.unit === "seconds"
  const displayMs = isSeconds ? (useAi ? validHoldMs : manualElapsed) : 0
  const targetMs = target * 1000
  const holdProgress = targetMs > 0 ? Math.min(1, displayMs / targetMs) : 0
  const supported = exercise?.aiStatus === "supported"
  const willUseAi = Boolean(currentItem?.aiEnabled && supported)
  const aiActive = useAi || (stage === "prep" && willUseAi)

  settingsRef.current = settings
  planRef.current = plan
  stageRef.current = stage
  pausedRef.current = paused
  targetRef.current = target

  useEffect(() => {
    voiceRef.current.setEnabled(settings.voiceEnabled)
    voiceRef.current.setRate(settings.voiceRate)
  }, [settings.voiceEnabled, settings.voiceRate])

  useEffect(() => {
    return () => {
      runtimeRef.current?.dispose()
      runtimeRef.current = null
      voiceRef.current.stop()
    }
  }, [])

  const beginSet = useCallback((nextItemIndex: number, nextSetNumber: number) => {
    const item = planRef.current.items[nextItemIndex]
    if (!item) return
    itemIndexRef.current = nextItemIndex
    setItemIndex(nextItemIndex)
    setNumberRef.current = nextSetNumber
    setSetNumber(nextSetNumber)
    const ai = !forceManualRef.current && item.aiEnabled && item.exercise.aiStatus === "supported"
    useAiRef.current = ai
    setUseAi(ai)
    evaluatorRef.current = ai ? createEvaluator(item.exercise.id) : null
    deciderRef.current.reset()
    voiceRef.current.reset()
    repsRef.current = 0
    setReps(0)
    validHoldMsRef.current = 0
    setValidHoldMs(0)
    manualElapsedRef.current = 0
    setManualElapsed(0)
    qualitySumRef.current = 0
    qualityCountRef.current = 0
    coverageRef.current = 0
    setFeedbackRef.current = []
    setFeedbackLog([])
    lastSnapshotRef.current = null
    setSnapshot(null)
    completingRef.current = false
    pausedRef.current = false
    setPaused(false)
    setStartedAtRef.current = Date.now()
    setStage("active")
  }, [])

  const completeSet = useCallback(() => {
    if (completingRef.current) return
    const item = planRef.current.items[itemIndexRef.current]
    if (!item) return
    const unit = item.exercise.unit
    const itemTarget = targetOf(item)
    const actual =
      unit === "reps"
        ? repsRef.current
        : Math.min(itemTarget, Math.floor((useAiRef.current ? validHoldMsRef.current : manualElapsedRef.current) / 1000))
    if (actual <= 0) return

    completingRef.current = true
    const quality = qualityCountRef.current > 0 ? Math.round(qualitySumRef.current / qualityCountRef.current) : null
    const result: SetResult = {
      id: uid("set"),
      exerciseId: item.exercise.id,
      setNumber: setNumberRef.current,
      unit,
      target: itemTarget,
      actual,
      quality,
      coverage: useAiRef.current ? coverageRef.current : 0,
      durationMs: Date.now() - setStartedAtRef.current,
      restMs: item.restSeconds * 1000,
      assessability: lastSnapshotRef.current?.assessability ?? (useAiRef.current ? "TRACKING_LOST" : "NOT_ASSESSABLE"),
      metrics: lastSnapshotRef.current?.metrics ?? {},
      feedback: setFeedbackRef.current,
      aiEnabled: useAiRef.current,
    }

    const nextSets = [...completedSetsRef.current, result]
    completedSetsRef.current = nextSets
    setCompletedSets(nextSets)

    const moreSets = setNumberRef.current < item.sets
    const moreItems = itemIndexRef.current < planRef.current.items.length - 1
    pendingRef.current = moreSets
      ? { kind: "set", itemIndex: itemIndexRef.current, setNumber: setNumberRef.current + 1 }
      : moreItems
        ? { kind: "item", itemIndex: itemIndexRef.current + 1, setNumber: 1 }
        : { kind: "finish" }

    setRestLeft(Math.max(0, item.restSeconds))
    setStage("rest")
    completingRef.current = false
  }, [])

  completeSetRef.current = completeSet

  const finishSession = useCallback(() => {
    let finalSets = completedSetsRef.current
    if (stageRef.current === "active") {
      const item = planRef.current.items[itemIndexRef.current]
      if (item) {
        const unit = item.exercise.unit
        const itemTarget = targetOf(item)
        const actual =
          unit === "reps"
            ? repsRef.current
            : Math.floor((useAiRef.current ? validHoldMsRef.current : manualElapsedRef.current) / 1000)
        if (actual > 0) {
          const quality = qualityCountRef.current > 0 ? Math.round(qualitySumRef.current / qualityCountRef.current) : null
          finalSets = [
            ...finalSets,
            {
              id: uid("set"),
              exerciseId: item.exercise.id,
              setNumber: setNumberRef.current,
              unit,
              target: itemTarget,
              actual,
              quality,
              coverage: useAiRef.current ? coverageRef.current : 0,
              durationMs: Date.now() - setStartedAtRef.current,
              restMs: 0,
              assessability: lastSnapshotRef.current?.assessability ?? "NOT_ASSESSABLE",
              metrics: lastSnapshotRef.current?.metrics ?? {},
              feedback: setFeedbackRef.current,
              aiEnabled: useAiRef.current,
            },
          ]
        }
      }
    }

    runtimeRef.current?.dispose()
    runtimeRef.current = null
    voiceRef.current.stop()

    if (finalSets.length === 0) {
      onExit()
      return
    }

    const endedAt = Date.now()
    const startedAt = sessionStartedAtRef.current || endedAt
    const totalReps = finalSets.filter((set) => set.unit === "reps").reduce((sum, set) => sum + set.actual, 0)
    const totalHold = finalSets.filter((set) => set.unit === "seconds").reduce((sum, set) => sum + set.actual * 1000, 0)
    const qualities = finalSets.map((set) => set.quality).filter((value): value is number => value !== null)
    const avgQuality = qualities.length > 0 ? Math.round(qualities.reduce((sum, value) => sum + value, 0) / qualities.length) : null
    const aiCount = finalSets.filter((set) => set.aiEnabled).length
    const source: SessionSource = aiCount === 0 ? "manual" : aiCount === finalSets.length ? "ai" : "mixed"

    onFinish({
      id: uid("session"),
      title: planRef.current.title,
      templateId: planRef.current.templateId,
      startedAt,
      endedAt,
      durationMs: endedAt - startedAt,
      totalReps,
      totalHoldMs: totalHold,
      avgQuality,
      sets: finalSets,
      source,
      engine: {
        engineVersion: ENGINE_VERSION,
        poseModel: POSE_MODEL_NAME,
        delegate: delegateRef.current,
      },
    })
  }, [onExit, onFinish])

  finishSessionRef.current = finishSession

  const advance = useCallback(() => {
    const pending = pendingRef.current
    pendingRef.current = null
    if (!pending || pending.kind === "finish") {
      finishSessionRef.current()
      return
    }
    beginSet(pending.itemIndex, pending.setNumber)
  }, [beginSet])

  advanceRef.current = advance

  useEffect(() => {
    if (stage !== "rest") return
    if (restLeft <= 0) {
      advanceRef.current()
      return
    }
    const id = setTimeout(() => setRestLeft((value) => Math.max(0, value - 1)), 1000)
    return () => clearTimeout(id)
  }, [stage, restLeft])

  useEffect(() => {
    if (stage !== "active" || paused) return
    if (!isSeconds || useAi) return
    const id = setInterval(() => {
      if (pausedRef.current) return
      const elapsed = Date.now() - setStartedAtRef.current
      manualElapsedRef.current = elapsed
      setManualElapsed(elapsed)
      if (elapsed >= targetRef.current * 1000) completeSetRef.current()
    }, 250)
    return () => clearInterval(id)
  }, [stage, paused, isSeconds, useAi])

  const handleFrame = useCallback((frame: PoseFrame) => {
    setPoseCount(frame.poseCount)
    runtimeRef.current?.draw(frame.landmarks, settingsRef.current.showSkeleton)
    if (stageRef.current !== "active" || pausedRef.current) return

    const evaluator = evaluatorRef.current
    if (!evaluator) return

    const video = videoRef.current
    const aspect = video && video.videoHeight > 0 ? video.videoWidth / video.videoHeight : 1
    const result = evaluator.evaluate({
      points: toPosePoints(frame.landmarks[0] ?? []),
      aspect,
      timestamp: frame.timestamp,
      poseCount: frame.poseCount,
    })
    lastSnapshotRef.current = result
    setSnapshot(result)

    if (result.coverage > 0) coverageRef.current = result.coverage
    if (result.quality !== null && (result.assessability === "READY" || result.assessability === "DEGRADED")) {
      qualitySumRef.current += result.quality
      qualityCountRef.current += 1
    }

    const item = planRef.current.items[itemIndexRef.current]
    const unit = item?.exercise.unit
    if (unit === "seconds") {
      validHoldMsRef.current = result.validHoldMs
      setValidHoldMs(result.validHoldMs)
    }
    if (result.repCompleted) {
      repsRef.current += 1
      setReps(repsRef.current)
    }

    const accepted = deciderRef.current.decide(result.feedback, frame.timestamp)
    if (accepted.length > 0) {
      const events: FeedbackEvent[] = accepted.map((signal) => ({
        id: uid("fb"),
        code: signal.code,
        message: signal.message,
        severity: signal.severity,
        at: Date.now(),
      }))
      setFeedbackRef.current = [...setFeedbackRef.current, ...events].slice(-30)
      setFeedbackLog((prev) => [...events, ...prev].slice(0, 8))
      for (const signal of accepted) voiceRef.current.speak(signal.code, signal.message)
    }

    if (!item) return
    const itemTarget = targetOf(item)
    if (unit === "reps" && repsRef.current >= itemTarget) completeSetRef.current()
    if (unit === "seconds" && result.validHoldMs >= itemTarget * 1000) completeSetRef.current()
  }, [])

  const startCamera = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) {
      setError("视频组件尚未就绪，请稍后重试")
      return
    }
    setError("")
    setStarting(true)
    autoStartRef.current = true
    forceManualRef.current = false
    sessionStartedAtRef.current = Date.now()
    updateSettings({ lastDeviceId: deviceId })
    const runtime = new PoseRuntime(videoRef.current, canvasRef.current, {
      onStatus: (status, detail) => {
        setRuntimeStatus(status)
        if (detail?.delegate) {
          setDelegate(detail.delegate)
          delegateRef.current = detail.delegate
        }
        if (status === "ready" && autoStartRef.current) {
          autoStartRef.current = false
          beginSet(0, 1)
        }
        if (status === "error" || status === "idle") setStarting(false)
      },
      onFrame: handleFrame,
      onMetrics: setMetrics,
      onError: (message) => {
        setError(message)
        setNotice({ kind: "bad", text: message })
        setRuntimeStatus("error")
        setStarting(false)
      },
      onNotice: setNotice,
      onDevices: setDevices,
    })
    runtimeRef.current = runtime
    await runtime.start({ deviceId: deviceId || undefined, delegate: "CPU", numPoses: 2 })
    setStarting(false)
  }, [beginSet, deviceId, handleFrame, updateSettings])

  const startManual = useCallback(() => {
    setError("")
    setNotice({ kind: "good", text: "手动训练模式 · 未启用摄像头" })
    setRuntimeStatus("idle")
    forceManualRef.current = true
    sessionStartedAtRef.current = Date.now()
    runtimeRef.current?.dispose()
    runtimeRef.current = null
    beginSet(0, 1)
  }, [beginSet])

  const togglePause = () => {
    if (paused) {
      if (pauseStartedRef.current !== null) {
        setStartedAtRef.current += Date.now() - pauseStartedRef.current
        pauseStartedRef.current = null
      }
      pausedRef.current = false
      setPaused(false)
      evaluatorRef.current?.reset()
      deciderRef.current.reset()
    } else {
      pauseStartedRef.current = Date.now()
      pausedRef.current = true
      setPaused(true)
      voiceRef.current.stop()
    }
  }

  const manualRep = () => {
    if (stage !== "active" || paused) return
    repsRef.current += 1
    setReps(repsRef.current)
    if (repsRef.current >= targetRef.current) completeSetRef.current()
  }

  const endTraining = () => {
    if (!window.confirm("结束本次训练？已完成的组会保存为训练记录。")) return
    finishSessionRef.current()
  }

  const assessabilityText =
    stage === "prep"
      ? "未启动"
      : !useAi
        ? "手动模式"
        : snapshot
          ? ASSESSABILITY_LABELS[snapshot.assessability]
          : runtimeStatus === "ready"
            ? "等待姿态"
            : "未启动"

  return (
    <div className="space-y-5 pb-24 sm:pb-0">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-primary text-xs font-semibold tracking-wide">LIVE TRAINING</p>
          <h1 className="font-heading text-foreground mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{plan.title}</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {totalSets} 组 · 已完成 {completedSets.length} 组
          </p>
        </div>
        <div className="flex gap-2">
          {stage === "prep" ? (
            <Button variant="outline" className="h-10 touch-manipulation rounded-full" onClick={onExit}>
              <X className="size-4" aria-hidden />
              返回
            </Button>
          ) : (
            <Button variant="destructive" className="h-10 touch-manipulation rounded-full" onClick={endTraining}>
              <Flag className="size-4" aria-hidden />
              结束训练
            </Button>
          )}
        </div>
      </header>

      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
        <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
      </div>

      {error ? (
        <div className="border-destructive/30 bg-destructive/5 text-destructive flex items-start gap-2 rounded-xl border p-3 text-sm">
          <VideoOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          <div>
            <p className="font-medium">{error}</p>
            <p className="mt-1 text-xs opacity-80">可以返回后重新开始，或检查浏览器摄像头权限。</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-3 sm:space-y-4">
          <div className="relative aspect-[3/4] max-h-[70dvh] overflow-hidden rounded-2xl bg-slate-950 ring-1 ring-foreground/10 sm:aspect-video sm:max-h-none">
            <video
              ref={videoRef}
              playsInline
              muted
              className={cn("h-full w-full object-cover", settings.mirror && "scale-x-[-1]")}
            />
            <canvas
              ref={canvasRef}
              className={cn("pointer-events-none absolute inset-0 h-full w-full object-cover", settings.mirror && "scale-x-[-1]")}
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 text-[11px]">
              <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-white">
                <span className={cn("size-1.5 rounded-full", runtimeStatus === "ready" ? "bg-emerald-400" : "bg-amber-400")} />
                {runtimeStatus === "ready" ? "实时检测" : runtimeStatus === "loading" ? "模型加载中" : runtimeStatus === "camera" ? "连接摄像头" : "待机"}
              </span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white">
                {delegate} · {poseCount} 人 · {metrics.samples > 0 ? `${metrics.fps.toFixed(0)} FPS` : "—"}
              </span>
            </div>

            {stage === "prep" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-slate-950/70 p-4 text-center text-white sm:p-6">
                <span className="flex size-12 items-center justify-center rounded-full bg-white/10">
                  <Camera className="size-6" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold">准备好摄像头后开始</p>
                  <p className="mt-1 max-w-sm text-xs text-white/70">
                    请确保全身入镜、光线充足。深蹲与平板支撑建议侧身面对镜头；视频帧只在本地处理。
                  </p>
                </div>
                <Button
                  onClick={startCamera}
                  disabled={starting}
                  className="h-11 w-full max-w-xs touch-manipulation rounded-full px-5 sm:w-auto"
                >
                  {starting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CirclePlay className="size-4" aria-hidden />}
                  {starting ? "正在启动…" : "启动摄像头并开始"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={startManual}
                  disabled={starting}
                  className="h-11 w-full max-w-xs touch-manipulation rounded-full text-white/80 hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  不使用摄像头，手动开始
                </Button>
                {devices.length > 0 ? (
                  <select
                    value={deviceId}
                    onChange={(event) => setDeviceId(event.target.value)}
                    disabled={starting}
                    className="h-9 w-full max-w-xs rounded-lg border border-white/20 bg-slate-900/80 px-2 text-base text-white sm:text-xs"
                    aria-label="选择摄像头"
                  >
                    <option value="">默认摄像头</option>
                    {devices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || "摄像头"}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
            ) : null}

            {stage === "rest" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/75 p-6 text-center text-white">
                <Timer className="size-8" aria-hidden />
                <p className="text-sm font-semibold">组间休息</p>
                <p className="text-4xl font-black tabular-nums">{restLeft}</p>
                <p className="text-xs text-white/70">下一组马上开始</p>
                <Button size="sm" variant="secondary" className="h-10 touch-manipulation rounded-full px-4" onClick={() => setRestLeft(0)}>
                  <SkipForward className="size-3.5" aria-hidden />
                  跳过休息
                </Button>
              </div>
            ) : null}

            {stage === "active" && runtimeStatus === "idle" && !paused ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/80 text-white">
                <VideoOff className="size-8" aria-hidden />
                <p className="text-sm font-semibold">手动训练模式</p>
                <p className="text-xs text-white/70">未启用摄像头，使用下方按钮记录次数或计时</p>
              </div>
            ) : null}

            {stage === "active" && paused ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/70 text-white">
                <CirclePause className="size-8" aria-hidden />
                <p className="text-sm font-semibold">已暂停</p>
                <p className="text-xs text-white/70">恢复后会重新评估当前姿态</p>
              </div>
            ) : null}

            {stage === "active" && !paused ? (
              <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:hidden">
                <div className="rounded-xl border border-white/10 bg-slate-950/65 p-3 text-white shadow-lg backdrop-blur-sm">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[10px] tracking-wide text-white/70">
                        第 {setNumber}/{currentItem?.sets ?? 0} 组 · {snapshot?.phase ?? (isSeconds ? "保持" : "计数")}
                      </p>
                      <p className="text-4xl leading-none font-black tabular-nums">
                        {isSeconds ? formatClock(displayMs) : reps}
                      </p>
                    </div>
                    <div className="shrink-0 text-right text-[11px] text-white/80">
                      <p>目标 {target} {isSeconds ? "秒" : "次"}</p>
                      <p>{aiActive ? (snapshot?.quality != null ? `${snapshot.quality} 分` : "评估中") : "手动"}</p>
                    </div>
                  </div>
                  {isSeconds ? (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
                      <div className="bg-primary h-full rounded-full" style={{ width: `${holdProgress * 100}%` }} />
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {stage === "active" && !paused && snapshot?.assessability === "NOT_ASSESSABLE" ? (
              <div className="absolute inset-x-3 bottom-28 rounded-lg bg-amber-500/90 px-3 py-2 text-xs font-medium text-amber-950 sm:bottom-3">
                {snapshot.reason ?? "当前画面无法可靠评估，请调整位置或确保单人入镜"}
              </div>
            ) : null}
          </div>

          <div className="hidden flex-wrap items-center gap-2 sm:flex">
            {stage === "active" ? (
              <>
                <Button variant={paused ? "default" : "outline"} className="rounded-full" onClick={togglePause}>
                  {paused ? <CirclePlay className="size-4" aria-hidden /> : <CirclePause className="size-4" aria-hidden />}
                  {paused ? "继续" : "暂停"}
                </Button>
                {!useAi && exercise?.unit === "reps" ? (
                  <Button variant="secondary" className="rounded-full" onClick={manualRep}>
                    +1 次
                  </Button>
                ) : null}
                <Button variant="outline" className="rounded-full" onClick={() => completeSetRef.current()}>
                  <Check className="size-4" aria-hidden />
                  完成本组
                </Button>
                <span className="text-muted-foreground ml-auto text-xs">
                  {useAi ? "AI 计数中" : "手动记录"} · {supported ? "本地推理" : "仅演示"}
                </span>
              </>
            ) : null}
            {stage === "prep" ? (
              <span className="text-muted-foreground text-xs">
                {notice.text}
              </span>
            ) : null}
            {stage === "rest" ? (
              <span className="text-muted-foreground text-xs">
                休息 {restLeft} 秒后进入下一组
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <MetricBox label="推理耗时 P95" value={metrics.samples ? `${metrics.p95.toFixed(0)} ms` : "—"} />
            <MetricBox label="有效帧率" value={metrics.samples ? `${metrics.fps.toFixed(1)} FPS` : "—"} />
            <MetricBox label="可评估性" value={assessabilityText} />
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader className="gap-1">
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                <span className="truncate">{exercise?.name ?? "训练"}</span>
                <span className="bg-primary/10 text-primary shrink-0 rounded-full px-2 py-0.5 text-[11px]">
                  第 {setNumber}/{currentItem?.sets ?? 0} 组
                </span>
              </CardTitle>
              <CardDescription>
                目标 {target} {isSeconds ? "秒" : "次"} · {aiActive ? "AI 辅助" : "手动"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-muted/40 rounded-xl p-3 text-center">
                {isSeconds ? (
                  <p className="text-4xl font-black tracking-tight tabular-nums">{formatClock(displayMs)}</p>
                ) : (
                  <p className="text-5xl font-black tracking-tight tabular-nums">{reps}</p>
                )}
                <p className="text-muted-foreground mt-1 text-xs">
                  {isSeconds ? `有效保持 / 目标 ${target} 秒` : `完成次数 / 目标 ${target} 次`}
                </p>
                {isSeconds ? (
                  <div className="bg-muted mt-2 h-1.5 overflow-hidden rounded-full">
                    <div className="bg-primary h-full rounded-full" style={{ width: `${holdProgress * 100}%` }} />
                  </div>
                ) : null}
              </div>

              {aiActive && snapshot ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">动作阶段</span>
                    <span className="font-medium">{snapshot.phase}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">动作质量</span>
                    <span className="font-medium">{snapshot.quality !== null ? `${snapshot.quality} 分` : "不可评估"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">指标覆盖率</span>
                    <span className="font-medium">{Math.round(snapshot.coverage * 100)}%</span>
                  </div>
                </div>
              ) : aiActive ? (
                <p className="text-muted-foreground text-xs leading-relaxed">
                  启动摄像头后，这里会显示动作阶段、质量分与指标覆盖率。
                </p>
              ) : (
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {supported
                    ? "当前动作已关闭 AI 辅助，使用手动计数/计时。"
                    : "该动作尚未通过 AI 验收，本期只提供演示与手动记录。"}
                </p>
              )}

              {feedbackLog.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                    <Volume2 className="size-3.5" aria-hidden />
                    实时反馈
                  </p>
                  {feedbackLog.slice(0, 3).map((event) => (
                    <p key={event.id} className="rounded-lg bg-amber-500/10 px-2 py-1 text-xs text-amber-700 dark:text-amber-300">
                      {event.message}
                    </p>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader className="gap-1">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Activity className="text-primary size-4" aria-hidden />
                已完成
              </CardTitle>
              <CardDescription>{completedSets.length} 组已保存到本次训练</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {completedSets.length === 0 ? (
                <p className="text-muted-foreground text-xs">完成一组后会显示在这里。</p>
              ) : (
                completedSets.map((set) => (
                  <div key={set.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground truncate">
                      第 {set.setNumber} 组 · {set.unit === "seconds" ? `${set.actual} 秒` : `${set.actual} 次`}
                    </span>
                    <span className="shrink-0">{set.quality !== null ? `${set.quality} 分` : "手动"}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="border-primary/20 bg-primary/5 rounded-xl border p-3 text-xs leading-relaxed">
            <p className="text-foreground flex items-center gap-1.5 font-medium">
              <Check className="text-primary size-3.5" aria-hidden />
              {aiActive ? "本地推理" : "数据与隐私"}
            </p>
            <p className="text-muted-foreground mt-1">
              {aiActive ? "姿态模型在浏览器 Worker 中运行，视频帧不会上传。" : "手动模式不上传任何摄像头数据，也不会进行姿态推理。"}
            </p>
          </div>

          {stage === "prep" && willUseAi ? (
            <div className="text-muted-foreground flex items-start gap-2 text-xs leading-relaxed">
              <Sparkles className="text-primary mt-0.5 size-3.5 shrink-0" aria-hidden />
              首次启动需要联网加载 MediaPipe 模型与 WASM；如果浏览器不支持，仍可使用手动模式。
            </div>
          ) : null}
        </aside>
      </div>

      {stage === "active" || stage === "rest" ? (
        <div
          role="toolbar"
          aria-label="训练控制"
          className="border-border/60 bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden"
        >
          {stage === "rest" ? (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-[11px]">组间休息</p>
                <p className="text-xl font-black tabular-nums">{restLeft} 秒</p>
              </div>
              <Button
                className="h-12 flex-1 touch-manipulation rounded-full"
                onClick={() => setRestLeft(0)}
              >
                <SkipForward className="size-4" aria-hidden />
                跳过休息
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button
                variant={paused ? "default" : "outline"}
                className="h-12 flex-1 touch-manipulation rounded-full"
                onClick={togglePause}
              >
                {paused ? <CirclePlay className="size-4" aria-hidden /> : <CirclePause className="size-4" aria-hidden />}
                {paused ? "继续" : "暂停"}
              </Button>
              {!useAi && exercise?.unit === "reps" ? (
                <Button
                  variant="secondary"
                  className="h-12 flex-1 touch-manipulation rounded-full text-base font-bold"
                  onClick={manualRep}
                >
                  +1 次
                </Button>
              ) : null}
              <Button className="h-12 flex-1 touch-manipulation rounded-full" onClick={() => completeSetRef.current()}>
                <Check className="size-4" aria-hidden />
                完成本组
              </Button>
              <Button
                variant="ghost"
                aria-label="结束训练"
                className="text-destructive h-12 w-12 shrink-0 touch-manipulation rounded-full"
                onClick={endTraining}
              >
                <Flag className="size-4" aria-hidden />
              </Button>
            </div>
          )}
        </div>
      ) : null}

      {stage === "prep" ? (
        <div className="flex justify-center">
          <Link href="/fit/exercises" className="text-muted-foreground hover:text-foreground text-xs underline-offset-4 hover:underline">
            先查看动作要点
          </Link>
        </div>
      ) : null}
    </div>
  )
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border/60 bg-card/80 rounded-xl border p-2.5 text-center">
      <p className="text-muted-foreground text-[11px]">{label}</p>
      <p className="text-foreground mt-0.5 text-sm font-semibold">{value}</p>
    </div>
  )
}

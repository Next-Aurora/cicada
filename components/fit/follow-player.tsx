"use client"

import {
  Camera,
  ChevronLeft,
  CirclePause,
  CirclePlay,
  Flag,
  Loader2,
  SkipForward,
  Timer,
  VideoOff,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { ExerciseDemo } from "@/components/fit/exercise-demo"
import { useFitData } from "@/components/fit/fit-data-provider"
import { useFitFocus } from "@/components/fit/fit-focus"
import { Button } from "@/components/ui/button"
import { formatClock } from "@/lib/fit/date"
import {
  createEvaluator,
  type Evaluator,
  FeedbackDecider,
  type FrameEvaluation,
  supportsAutoCount,
  toPosePoints,
} from "@/lib/fit/engine"
import type { Landmark } from "@/lib/fit/engine/pose"
import { getExercise } from "@/lib/fit/exercises"
import { PoseRuntime, type RuntimeStatus } from "@/lib/fit/pose/runtime"
import type { Delegate, PoseFrame } from "@/lib/fit/pose/types"
import { followProgramDurationSec, followProgramWorkCount } from "@/lib/fit/programs"
import { uid } from "@/lib/fit/store"
import {
  ENGINE_VERSION,
  type ExerciseUnit,
  type FollowProgram,
  type FollowSegment,
  POSE_MODEL_NAME,
  type SessionRecord,
  type SetResult,
} from "@/lib/fit/types"
import { VoiceCoach } from "@/lib/fit/voice"
import { cn } from "@/lib/utils"

const LEAD_IN_MS = 3000
const KEY_LANDMARKS = [11, 12, 23, 24, 25, 26, 27, 28]

type Phase = "prep" | "lead" | "work" | "rest" | "done"

type WakeLockLike = { release: () => Promise<void> }

const ASSESSABILITY_LABELS: Record<FrameEvaluation["assessability"], string> = {
  READY: "正常",
  DEGRADED: "部分可用",
  NOT_ASSESSABLE: "无法识别",
  TRACKING_LOST: "没检测到人",
}

const RUNTIME_LABELS: Record<RuntimeStatus, string> = {
  idle: "未开启",
  camera: "连接摄像头",
  loading: "加载识别模型",
  ready: "识别中",
  error: "识别出错",
}

function nextWorkSegment(segments: FollowSegment[], from: number): FollowSegment | undefined {
  for (let index = from + 1; index < segments.length; index += 1) {
    const segment = segments[index]
    if (segment?.kind === "work") return segment
  }
  return undefined
}

function segmentName(segment: FollowSegment | undefined) {
  if (!segment || segment.kind !== "work" || !segment.exerciseId) return ""
  return getExercise(segment.exerciseId)?.name ?? ""
}

function pickPrimaryPose(poses: Landmark[][]) {
  let pose = poses[0] ?? []
  let visible = -1
  for (const candidate of poses) {
    if (!candidate?.length) continue
    const count = KEY_LANDMARKS.filter((index) => (candidate[index]?.visibility ?? 0) > 0.5).length
    if (count > visible) {
      visible = count
      pose = candidate
    }
  }
  return { pose, visible: Math.max(0, visible) }
}

export function FollowPlayer({ program }: { program: FollowProgram }) {
  const { data, addSession, updateSettings } = useFitData()
  const { setFocus } = useFitFocus()
  const router = useRouter()

  const [phase, setPhase] = useState<Phase>("prep")
  const [index, setIndex] = useState(0)
  const [remainingMs, setRemainingMs] = useState(0)
  const [paused, setPaused] = useState(false)
  const [cameraEnabled, setCameraEnabled] = useState(false)
  const [startingCamera, setStartingCamera] = useState(false)
  const [cameraError, setCameraError] = useState("")
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>("idle")
  const [delegate, setDelegate] = useState<Delegate>("CPU")
  const [reps, setReps] = useState(0)
  const [validHoldMs, setValidHoldMs] = useState(0)
  const [snapshot, setSnapshot] = useState<FrameEvaluation | null>(null)
  const [poseCount, setPoseCount] = useState(0)
  const [bodyVisible, setBodyVisible] = useState(0)

  const phaseRef = useRef<Phase>("prep")
  const indexRef = useRef(0)
  const remainingRef = useRef(0)
  const deadlineRef = useRef(0)
  const pausedRef = useRef(false)
  const resultsRef = useRef(new Map<number, SetResult>())
  const startedAtRef = useRef(Date.now())
  const finishingRef = useRef(false)
  const countdownSpokenRef = useRef(false)
  const voiceRef = useRef(new VoiceCoach(1200))
  const wakeLockRef = useRef<WakeLockLike | null>(null)
  const cameraEnabledRef = useRef(false)
  const cameraReadyRef = useRef(false)
  const pendingStartRef = useRef(false)
  const evaluatorRef = useRef<Evaluator | null>(null)
  const deciderRef = useRef(new FeedbackDecider())
  const repsRef = useRef(0)
  const validHoldMsRef = useRef(0)
  const repsOffsetRef = useRef(0)
  const validHoldOffsetRef = useRef(0)
  const snapshotRef = useRef<FrameEvaluation | null>(null)
  const qualitySumRef = useRef(0)
  const qualityCountRef = useRef(0)
  const coverageRef = useRef(0)
  const delegateRef = useRef<Delegate>("CPU")
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const runtimeRef = useRef<PoseRuntime | null>(null)
  const settingsRef = useRef(data.settings)
  const lastDeviceIdRef = useRef(data.settings.lastDeviceId)

  settingsRef.current = data.settings
  lastDeviceIdRef.current = data.settings.lastDeviceId
  cameraEnabledRef.current = cameraEnabled
  delegateRef.current = delegate

  const totalSec = useMemo(() => followProgramDurationSec(program), [program])
  const workTotal = useMemo(() => followProgramWorkCount(program), [program])

  useEffect(() => {
    voiceRef.current.setEnabled(data.settings.voiceEnabled)
    voiceRef.current.setRate(data.settings.voiceRate)
  }, [data.settings.voiceEnabled, data.settings.voiceRate])

  useEffect(() => {
    setFocus(true)
    return () => {
      setFocus(false)
      voiceRef.current.stop()
    }
  }, [setFocus])

  useEffect(() => {
    return () => {
      runtimeRef.current?.dispose()
      runtimeRef.current = null
    }
  }, [])

  useEffect(() => {
    let alive = true
    const acquire = async () => {
      if (!("wakeLock" in navigator)) return
      try {
        const lock = await navigator.wakeLock.request("screen")
        if (alive) wakeLockRef.current = lock
      } catch {
        // 屏幕常亮申请失败不影响跟练。
      }
    }
    void acquire()

    const onVisible = () => {
      if (document.visibilityState === "visible") void acquire()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      alive = false
      document.removeEventListener("visibilitychange", onVisible)
      const lock = wakeLockRef.current
      wakeLockRef.current = null
      if (lock) void lock.release().catch(() => {})
    }
  }, [])

  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState !== "hidden") return
      if (phaseRef.current === "prep" || phaseRef.current === "done" || pausedRef.current) return
      remainingRef.current = deadlineRef.current
        ? Math.max(0, deadlineRef.current - performance.now())
        : remainingRef.current
      pausedRef.current = true
      setPaused(true)
      setRemainingMs(remainingRef.current)
    }
    document.addEventListener("visibilitychange", onHidden)
    return () => document.removeEventListener("visibilitychange", onHidden)
  }, [])

  const handleFrame = useCallback(
    (frame: PoseFrame) => {
      setPoseCount(frame.poseCount)
      runtimeRef.current?.draw(frame.landmarks, settingsRef.current.showSkeleton)
      const primary = pickPrimaryPose(frame.landmarks)
      setBodyVisible(primary.visible)
      if (phaseRef.current !== "work" || pausedRef.current) return

      const evaluator = evaluatorRef.current
      if (!evaluator) return

      const video = videoRef.current
      const aspect = video && video.videoHeight > 0 ? video.videoWidth / video.videoHeight : 1
      const result = evaluator.evaluate({
        points: toPosePoints(primary.pose),
        aspect,
        timestamp: frame.timestamp,
        poseCount: frame.poseCount,
      })
      snapshotRef.current = result
      setSnapshot(result)

      if (result.coverage > 0) coverageRef.current = result.coverage
      if (result.quality !== null && (result.assessability === "READY" || result.assessability === "DEGRADED")) {
        qualitySumRef.current += result.quality
        qualityCountRef.current += 1
      }

      const segment = program.segments[indexRef.current]
      const exercise = segment?.exerciseId ? getExercise(segment.exerciseId) : undefined
      if (exercise?.unit === "seconds") {
        validHoldMsRef.current = validHoldOffsetRef.current + result.validHoldMs
        setValidHoldMs(validHoldMsRef.current)
      }
      if (exercise?.unit === "reps") {
        repsRef.current = repsOffsetRef.current + result.repCount
        setReps(repsRef.current)
      }

      const accepted = deciderRef.current.decide(result.feedback, frame.timestamp)
      for (const signal of accepted) voiceRef.current.speak(signal.code, signal.message)
    },
    [program]
  )

  useEffect(() => {
    if (!cameraEnabled) return
    if (runtimeRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    setStartingCamera(true)
    setCameraError("")
    const runtime = new PoseRuntime(video, canvas, {
      onStatus: (status, detail) => {
        setRuntimeStatus(status)
        if (status === "camera" || status === "loading") setStartingCamera(true)
        if (detail?.delegate) {
          setDelegate(detail.delegate)
          delegateRef.current = detail.delegate
        }
        if (status === "ready") {
          cameraReadyRef.current = true
          setStartingCamera(false)
          if (pendingStartRef.current) {
            pendingStartRef.current = false
            beginLeadInRef.current()
          }
        }
        if (status === "error" || status === "idle") setStartingCamera(false)
      },
      onFrame: handleFrame,
      onError: (message) => {
        setCameraError(message)
        setRuntimeStatus("error")
        setStartingCamera(false)
        pendingStartRef.current = false
        setCameraEnabled(false)
      },
      onDeviceReset: () => updateSettings({ lastDeviceId: "" }),
    })
    runtimeRef.current = runtime
    void runtime.start({
      deviceId: lastDeviceIdRef.current || undefined,
      delegate: "GPU",
      numPoses: 2,
    })

    return () => {
      runtime.dispose()
      if (runtimeRef.current === runtime) runtimeRef.current = null
      cameraReadyRef.current = false
    }
  }, [cameraEnabled, handleFrame, updateSettings])

  const beginLeadIn = useCallback(() => {
    startedAtRef.current = Date.now()
    phaseRef.current = "lead"
    setPhase("lead")
    pausedRef.current = false
    setPaused(false)
    remainingRef.current = LEAD_IN_MS
    setRemainingMs(LEAD_IN_MS)
    deadlineRef.current = performance.now() + LEAD_IN_MS
  }, [])

  const beginLeadInRef = useRef(beginLeadIn)
  beginLeadInRef.current = beginLeadIn

  const requestCamera = useCallback(() => {
    if (cameraReadyRef.current) {
      beginLeadIn()
      return
    }
    setCameraError("")
    setStartingCamera(true)
    pendingStartRef.current = true
    setCameraEnabled(true)
  }, [beginLeadIn])

  const startManual = useCallback(() => {
    pendingStartRef.current = false
    setStartingCamera(false)
    beginLeadIn()
  }, [beginLeadIn])

  const recordSegment = useCallback(
    (segmentIndex: number) => {
      const segment = program.segments[segmentIndex]
      if (!segment || segment.kind !== "work" || !segment.exerciseId) return

      const exercise = getExercise(segment.exerciseId)
      const elapsedMs = Math.max(0, segment.durationSec * 1000 - remainingRef.current)
      const elapsedSec = Math.round(elapsedMs / 1000)
      const cameraCounted = Boolean(cameraEnabledRef.current && evaluatorRef.current && supportsAutoCount(segment.exerciseId))

      let unit: ExerciseUnit = "seconds"
      let target = segment.durationSec
      let actual = elapsedSec

      if (cameraCounted && exercise?.unit === "reps") {
        unit = "reps"
        target = segment.targetReps ?? Math.max(1, Math.round(segment.durationSec / 3))
        actual = repsRef.current
      } else if (cameraCounted && exercise?.unit === "seconds") {
        actual = Math.round(validHoldMsRef.current / 1000)
      }

      if (actual < 1 && elapsedSec < 1) return

      const quality =
        qualityCountRef.current > 0 ? Math.round(qualitySumRef.current / qualityCountRef.current) : null

      const result: SetResult = {
        id: uid("set"),
        exerciseId: segment.exerciseId,
        setNumber: 0,
        unit,
        target,
        actual,
        quality,
        coverage: cameraCounted ? coverageRef.current : 0,
        durationMs: Math.max(0, elapsedMs),
        restMs: 0,
        assessability: snapshotRef.current?.assessability ?? "NOT_ASSESSABLE",
        metrics: snapshotRef.current?.metrics ?? {},
        feedback: [],
        aiEnabled: cameraCounted,
      }
      resultsRef.current.set(segmentIndex, result)
    },
    [program]
  )

  const beginSegment = useCallback(
    (nextIndex: number) => {
      const segment = program.segments[nextIndex]
      if (!segment) return

      indexRef.current = nextIndex
      setIndex(nextIndex)
      phaseRef.current = segment.kind
      setPhase(segment.kind)
      pausedRef.current = false
      setPaused(false)
      countdownSpokenRef.current = false

      const exercise = segment.exerciseId ? getExercise(segment.exerciseId) : undefined
      const auto = Boolean(cameraEnabledRef.current && exercise && supportsAutoCount(exercise.id))
      evaluatorRef.current = auto && exercise ? createEvaluator(exercise.id) : null
      deciderRef.current.reset()
      repsRef.current = 0
      setReps(0)
      validHoldMsRef.current = 0
      setValidHoldMs(0)
      repsOffsetRef.current = 0
      validHoldOffsetRef.current = 0
      snapshotRef.current = null
      setSnapshot(null)
      qualitySumRef.current = 0
      qualityCountRef.current = 0
      coverageRef.current = 0

      const durationMs = segment.durationSec * 1000
      remainingRef.current = durationMs
      setRemainingMs(durationMs)
      deadlineRef.current = performance.now() + durationMs

      if (segment.kind === "work" && segment.exerciseId) {
        voiceRef.current.speak(`follow-work-${segment.id}`, `开始，${segmentName(segment)}`)
      } else {
        voiceRef.current.speak(`follow-rest-${segment.id}`, `休息 ${segment.durationSec} 秒`)
      }
    },
    [program]
  )

  const finish = useCallback(() => {
    if (finishingRef.current) return
    finishingRef.current = true

    if (phaseRef.current === "work") recordSegment(indexRef.current)

    const ordered = Array.from(resultsRef.current.entries())
      .sort((left, right) => left[0] - right[0])
      .map(([, set], resultIndex) => ({ ...set, setNumber: resultIndex + 1 }))

    const usedCamera = cameraEnabledRef.current
    runtimeRef.current?.dispose()
    runtimeRef.current = null
    cameraEnabledRef.current = false

    if (ordered.length === 0) {
      router.push("/fit/follow")
      return
    }

    const endedAt = Date.now()
    const session: SessionRecord = {
      id: uid("session"),
      title: program.title,
      programId: program.id,
      startedAt: startedAtRef.current,
      endedAt,
      durationMs: endedAt - startedAtRef.current,
      totalReps: ordered.filter((set) => set.unit === "reps").reduce((sum, set) => sum + set.actual, 0),
      totalHoldMs: ordered
        .filter((set) => set.unit === "seconds")
        .reduce((sum, set) => sum + set.actual * 1000, 0),
      avgQuality: null,
      sets: ordered,
      source: "follow",
      engine: {
        engineVersion: ENGINE_VERSION,
        poseModel: POSE_MODEL_NAME,
        delegate: usedCamera ? delegateRef.current : "未使用摄像头",
      },
    }
    addSession(session)
    router.push(`/fit/history/${session.id}`)
  }, [addSession, program, recordSegment, router])

  const finishRef = useRef(finish)
  finishRef.current = finish

  const advance = useCallback(() => {
    if (phaseRef.current === "lead") {
      beginSegment(0)
      return
    }
    if (phaseRef.current === "prep") return

    const currentIndex = indexRef.current
    if (program.segments[currentIndex]?.kind === "work") recordSegment(currentIndex)

    const next = currentIndex + 1
    if (next >= program.segments.length) {
      finishRef.current()
      return
    }
    beginSegment(next)
  }, [beginSegment, program, recordSegment])

  const advanceRef = useRef(advance)
  advanceRef.current = advance

  useEffect(() => {
    if (paused || phase === "done" || phase === "prep") return
    if (deadlineRef.current === 0) {
      deadlineRef.current = performance.now() + remainingRef.current
    }

    const tick = () => {
      const left = Math.max(0, deadlineRef.current - performance.now())
      remainingRef.current = left
      setRemainingMs(left)

      if (left <= 3000 && left > 0 && !countdownSpokenRef.current) {
        countdownSpokenRef.current = true
        voiceRef.current.speak(`follow-countdown-${phase}-${index}`, "还有三秒")
      }

      if (left <= 0) advanceRef.current()
    }

    tick()
    const timer = window.setInterval(tick, 100)
    return () => window.clearInterval(timer)
  }, [index, paused, phase])

  const togglePause = useCallback(() => {
    if (phaseRef.current === "prep" || phaseRef.current === "done") return

    if (pausedRef.current) {
      pausedRef.current = false
      setPaused(false)
      deadlineRef.current = performance.now() + remainingRef.current
      repsOffsetRef.current = repsRef.current
      validHoldOffsetRef.current = validHoldMsRef.current
      evaluatorRef.current?.reset()
      deciderRef.current.reset()
      return
    }

    remainingRef.current = deadlineRef.current
      ? Math.max(0, deadlineRef.current - performance.now())
      : remainingRef.current
    pausedRef.current = true
    setPaused(true)
    setRemainingMs(remainingRef.current)
    voiceRef.current.stop()
  }, [])

  const skip = useCallback(() => {
    if (phaseRef.current === "prep") return
    if (phaseRef.current === "lead") {
      beginSegment(0)
      return
    }

    const currentIndex = indexRef.current
    if (program.segments[currentIndex]?.kind === "work") recordSegment(currentIndex)

    const next = currentIndex + 1
    if (next >= program.segments.length) {
      finishRef.current()
      return
    }
    beginSegment(next)
  }, [beginSegment, program, recordSegment])

  const back = useCallback(() => {
    if (phaseRef.current === "prep" || phaseRef.current === "lead") return
    beginSegment(Math.max(0, indexRef.current - 1))
  }, [beginSegment])

  const current = program.segments[index]
  const firstWork = program.segments.find((segment) => segment.kind === "work")
  const upcoming = nextWorkSegment(program.segments, index)
  const displaySegment = phase === "prep" || phase === "lead" ? firstWork : phase === "rest" ? (upcoming ?? current) : current
  const displayExercise = displaySegment?.exerciseId ? getExercise(displaySegment.exerciseId) : undefined
  const cue = displaySegment?.cue ?? displayExercise?.cues[0]
  const currentExercise = current?.exerciseId ? getExercise(current.exerciseId) : undefined
  const cameraCounting =
    cameraEnabled &&
    current?.kind === "work" &&
    Boolean(currentExercise && supportsAutoCount(currentExercise.id))

  const workBefore = program.segments.slice(0, index).filter((segment) => segment.kind === "work").length
  const currentWorkNumber = current?.kind === "work" ? workBefore + 1 : workBefore
  const currentElapsedSec =
    phase === "prep" || phase === "lead" || !current
      ? 0
      : Math.max(0, current.durationSec - remainingMs / 1000)
  const completedSec =
    program.segments.slice(0, index).reduce((sum, segment) => sum + segment.durationSec, 0) + currentElapsedSec
  const progress = totalSec > 0 ? Math.min(100, (completedSec / totalSec) * 100) : 0
  const remainingTotalMs = Math.max(0, (totalSec - completedSec) * 1000)
  const isPrep = phase === "prep"
  const isLead = phase === "lead"
  const isRest = phase === "rest"
  const leadNumber = Math.max(1, Math.ceil(Math.max(remainingMs, 1) / 1000))

  const cameraMetric = !cameraEnabled
    ? ""
    : cameraCounting && currentExercise?.unit === "reps"
      ? `有效 ${reps} 次`
      : cameraCounting && currentExercise?.unit === "seconds"
        ? `有效 ${Math.floor(validHoldMs / 1000)} 秒`
        : RUNTIME_LABELS[runtimeStatus]

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950 text-white">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-4 px-4 pt-4 pb-6 sm:px-6">
        <header className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={finish}
            className="h-10 touch-manipulation rounded-full text-white/75 hover:bg-white/10 hover:text-white"
          >
            <Flag className="size-4" aria-hidden />
            结束
          </Button>
          <div className="min-w-0 text-center">
            <p className="truncate text-sm font-semibold">{program.title}</p>
            <p className="text-[11px] text-white/55">
              {workTotal} 个动作 · 剩余 {formatClock(remainingTotalMs)}
            </p>
          </div>
          {isPrep ? (
            <span className="w-10" aria-hidden />
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={togglePause}
              className="h-10 touch-manipulation rounded-full text-white/75 hover:bg-white/10 hover:text-white"
              aria-label={paused ? "继续" : "暂停"}
            >
              {paused ? <CirclePlay className="size-5" aria-hidden /> : <CirclePause className="size-5" aria-hidden />}
            </Button>
          )}
        </header>

        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="relative">
          <ExerciseDemo exercise={displayExercise} className="h-60 w-full sm:h-80" />

          {cameraEnabled ? (
            <div className="absolute right-2 bottom-2 z-10 w-24 overflow-hidden rounded-xl border border-white/20 bg-black/70 sm:w-32">
              <div className={cn("relative aspect-[3/4]", data.settings.mirror && "scale-x-[-1]")}>
                <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
                <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
              </div>
              <p className="bg-black/60 px-1.5 py-1 text-[10px] leading-tight text-white/80">{cameraMetric}</p>
            </div>
          ) : null}

          {isLead ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-slate-950/75 backdrop-blur-[2px]">
              <p className="text-sm text-white/70">准备开始</p>
              <p className="mt-1 text-7xl font-black tracking-tight tabular-nums">{leadNumber}</p>
              <p className="mt-2 text-sm text-white/70">第一个动作：{segmentName(firstWork)}</p>
            </div>
          ) : null}

          {paused && !isLead && !isPrep ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950/75 backdrop-blur-[2px]">
              <CirclePause className="size-10 text-white/70" aria-hidden />
              <p className="text-sm font-medium">已暂停</p>
              <Button type="button" onClick={togglePause} className="h-10 touch-manipulation rounded-full px-5">
                继续
              </Button>
            </div>
          ) : null}
        </div>

        {isPrep ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <p className="max-w-md text-sm leading-relaxed text-white/70">{program.description}</p>
            {cameraError ? (
              <p className="text-destructive flex items-center gap-1.5 text-xs">
                <VideoOff className="size-3.5" aria-hidden />
                {cameraError}
              </p>
            ) : null}
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Button
                type="button"
                onClick={requestCamera}
                disabled={startingCamera}
                className="h-12 touch-manipulation rounded-full px-5"
              >
                {startingCamera ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Camera className="size-4" aria-hidden />
                )}
                {startingCamera ? "正在打开摄像头…" : "开启摄像头跟练"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={startManual}
                className="h-12 touch-manipulation rounded-full border-white/15 bg-white/5 px-5 text-white hover:bg-white/10 hover:text-white"
              >
                不用摄像头，直接开始
              </Button>
            </div>
            <p className="text-[11px] leading-relaxed text-white/40">
              深蹲和平板支撑会显示有效次数/保持时间，其余动作按时间跟练。
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-xs tracking-[0.16em] text-white/45">
                {isLead ? "准备" : isRest ? "休息" : `动作 ${currentWorkNumber} / ${workTotal}`}
              </p>
              {!isLead ? (
                <p className="text-4xl font-black tracking-tight tabular-nums sm:text-5xl">{formatClock(remainingMs)}</p>
              ) : null}
              <p className="text-lg font-semibold" aria-live="polite">
                {isLead
                  ? "准备一下"
                  : isRest
                    ? upcoming
                      ? `下一个：${segmentName(upcoming)}`
                      : "休息一下"
                    : segmentName(current)}
              </p>
              {cue ? <p className="max-w-md text-sm leading-relaxed text-white/60">{cue}</p> : null}
              {cameraEnabled && !isLead ? (
                <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/50">
                  <span>{RUNTIME_LABELS[runtimeStatus]}</span>
                  {poseCount > 0 ? <span>{poseCount} 人</span> : null}
                  {runtimeStatus === "ready" && bodyVisible < 6 ? <span>没看到全身</span> : null}
                  {snapshot ? <span>{ASSESSABILITY_LABELS[snapshot.assessability]}</span> : null}
                  {cameraCounting && currentExercise?.unit === "reps" ? (
                    <span>
                      有效 {reps} / {current?.targetReps ?? Math.max(1, Math.round((current?.durationSec ?? 30) / 3))} 次
                    </span>
                  ) : null}
                  {cameraCounting && currentExercise?.unit === "seconds" ? (
                    <span>
                      有效保持 {Math.floor(validHoldMs / 1000)} / {current?.durationSec ?? 0} 秒
                    </span>
                  ) : null}
                </div>
              ) : null}
              {cameraError && !isPrep ? (
                <p className="text-destructive flex items-center gap-1.5 text-[11px]">
                  <VideoOff className="size-3.5" aria-hidden />
                  摄像头已断开，接下来的动作按时间记录
                </p>
              ) : null}
              {!isLead && !isRest && upcoming ? (
                <p className="mt-1 text-[11px] text-white/40">接下来：{segmentName(upcoming)}</p>
              ) : null}
            </div>

            <div className="mt-auto flex items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={back}
                disabled={isLead || index === 0}
                className="h-12 w-12 touch-manipulation rounded-full border-white/15 bg-white/5 p-0 text-white hover:bg-white/10 hover:text-white disabled:opacity-30"
                aria-label="上一个"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </Button>
              <Button
                type="button"
                onClick={togglePause}
                className="h-14 w-14 touch-manipulation rounded-full p-0"
                aria-label={paused ? "继续" : "暂停"}
              >
                {paused ? <CirclePlay className="size-6" aria-hidden /> : <CirclePause className="size-6" aria-hidden />}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={skip}
                className="h-12 w-12 touch-manipulation rounded-full border-white/15 bg-white/5 p-0 text-white hover:bg-white/10 hover:text-white"
                aria-label="跳过"
              >
                <SkipForward className="size-5" aria-hidden />
              </Button>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-white/35">
              <Timer className="size-3.5" aria-hidden />
              按时间自动切换，切到后台会自动暂停
            </p>
          </>
        )}
      </div>
    </div>
  )
}

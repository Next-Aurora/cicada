"use client"

import { useEffect, useState } from "react"

import { getExercise } from "@/lib/fit/exercises"
import { cn } from "@/lib/utils"

type Point = { x: number; y: number }

type ReferencePoseProps = {
  exerciseId: string
  /** 当前识别到的阶段，用于高亮阶段条。 */
  phase?: string
  className?: string
}

const VIEW_W = 220
const VIEW_H = 250

/** 两段式关节求解：已知髋、踝，求膝盖位置（膝盖朝前）。 */
function solveKnee(hip: Point, ankle: Point, thigh: number, shin: number): Point {
  const dx = ankle.x - hip.x
  const dy = ankle.y - hip.y
  const d = Math.max(1, Math.hypot(dx, dy))
  const reach = Math.min(d, thigh + shin - 0.5)
  const along = (thigh * thigh - shin * shin + reach * reach) / (2 * reach)
  const offset = Math.sqrt(Math.max(0, thigh * thigh - along * along))
  const ux = dx / d
  const uy = dy / d
  const mx = hip.x + ux * along
  const my = hip.y + uy * along
  const first = { x: mx + uy * offset, y: my - ux * offset }
  const second = { x: mx - uy * offset, y: my + ux * offset }
  return first.x > second.x ? first : second
}

function squatPose(depth: number) {
  const ankle = { x: 116, y: 230 }
  const hip = { x: 104 - 22 * depth, y: 112 + 46 * depth }
  const knee = solveKnee(hip, ankle, 62, 62)
  const shoulder = { x: hip.x + 4 + 20 * depth, y: hip.y - 60 }
  const head = { x: shoulder.x + 9, y: shoulder.y - 24 }
  const elbow = { x: shoulder.x + 18, y: shoulder.y + 24 }
  const hand = { x: shoulder.x + 44, y: shoulder.y + 20 }
  const far = {
    knee: { x: knee.x + 14, y: knee.y + 2 },
    ankle: { x: ankle.x + 16, y: ankle.y },
    elbow: { x: elbow.x - 12, y: elbow.y + 2 },
    hand: { x: hand.x - 14, y: hand.y + 2 },
  }
  return { ankle, knee, hip, shoulder, head, elbow, hand, far }
}

function plankPose(breath: number) {
  const lift = Math.sin(breath * Math.PI * 2) * 1.4
  const shoulder = { x: 70, y: 150 + lift }
  const hip = { x: 126, y: 158 + lift }
  const knee = { x: 160, y: 163 + lift }
  const ankle = { x: 192, y: 168 + lift }
  const elbow = { x: 70, y: 192 }
  const hand = { x: 100, y: 194 }
  const head = { x: 52, y: 141 + lift }
  const far = {
    knee: { x: knee.x - 2, y: knee.y + 9 },
    ankle: { x: ankle.x - 2, y: ankle.y + 9 },
    elbow: { x: elbow.x + 10, y: elbow.y + 4 },
    hand: { x: hand.x + 12, y: hand.y + 4 },
  }
  return { ankle, knee, hip, shoulder, head, elbow, hand, far }
}

const PHASE_STEPS: Record<string, string[]> = {
  squat: ["站姿", "下蹲", "底部", "起身"],
  plank: ["等待保持", "保持中", "需要调整"],
}

export function ReferencePose({ exerciseId, phase, className }: ReferencePoseProps) {
  const [clock, setClock] = useState(0)
  const animated = exerciseId === "squat" || exerciseId === "plank"

  useEffect(() => {
    if (!animated) return
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setClock(700)
      return
    }
    let raf = 0
    let last = 0
    const loop = (now: number) => {
      if (now - last > 40) {
        last = now
        setClock(now)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [animated])

  const exercise = getExercise(exerciseId)
  const progress = 0.5 - 0.5 * Math.cos((clock / 1400) * Math.PI)
  const steps = PHASE_STEPS[exerciseId] ?? []
  const activeStep = phase && steps.includes(phase) ? phase : exerciseId === "squat" ? "站姿" : "保持"

  if (!animated) {
    return (
      <div
        className={cn(
          "border-border/60 bg-muted/20 flex min-h-52 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 text-center",
          className
        )}
      >
        <p className="text-sm font-medium">示范画面制作中</p>
        <p className="text-muted-foreground max-w-56 text-xs leading-relaxed">
          先按动作步骤和要点练习，用下方按钮记录次数。
        </p>
      </div>
    )
  }

  const pose = exerciseId === "squat" ? squatPose(progress) : plankPose(progress)
  const ground = exerciseId === "squat" ? 234 : 202
  const limbs: Array<[Point, Point]> = [
    [pose.hip, pose.knee],
    [pose.knee, pose.ankle],
    [pose.shoulder, pose.elbow],
    [pose.elbow, pose.hand],
  ]
  const farLimbs: Array<[Point, Point]> = [
    [pose.hip, pose.far.knee],
    [pose.far.knee, pose.far.ankle],
    [pose.shoulder, pose.far.elbow],
    [pose.far.elbow, pose.far.hand],
  ]
  const joints: Point[] = [pose.shoulder, pose.hip, pose.knee, pose.ankle, pose.elbow, pose.hand]

  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-slate-950 to-slate-900 ring-1 ring-foreground/10",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 text-[11px]">
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/75">示范 · 循环播放</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/75">
          {exercise?.view === "front" ? "正面视角" : "侧面视角"}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label="参考动作示意"
      >
        <line
          x1={22}
          y1={ground}
          x2={VIEW_W - 22}
          y2={ground}
          stroke="currentColor"
          className="text-white/15"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="6 6"
        />

        {exerciseId === "plank" ? (
          <line
            x1={pose.shoulder.x}
            y1={pose.shoulder.y}
            x2={pose.ankle.x}
            y2={pose.ankle.y}
            stroke="currentColor"
            className="text-emerald-300/45"
            strokeWidth={1.5}
            strokeDasharray="5 5"
          />
        ) : (
          <path
            d={`M ${pose.hip.x} ${pose.hip.y} L ${pose.knee.x} ${pose.knee.y} L ${pose.ankle.x} ${pose.ankle.y}`}
            fill="none"
            stroke="currentColor"
            className="text-primary/20"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {farLimbs.map(([from, to], index) => (
          <line
            key={`far-${index}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="currentColor"
            className="text-teal-300/40"
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}

        <line
          x1={pose.shoulder.x}
          y1={pose.shoulder.y}
          x2={pose.hip.x}
          y2={pose.hip.y}
          stroke="currentColor"
          className="text-teal-300"
          strokeWidth={7}
          strokeLinecap="round"
        />

        {limbs.map(([from, to], index) => (
          <line
            key={`near-${index}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="currentColor"
            className="text-teal-300"
            strokeWidth={5}
            strokeLinecap="round"
          />
        ))}

        <line
          x1={pose.ankle.x}
          y1={pose.ankle.y}
          x2={pose.ankle.x + 14}
          y2={pose.ankle.y}
          stroke="currentColor"
          className="text-teal-300"
          strokeWidth={4}
          strokeLinecap="round"
        />

        {joints.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={3.5} className="fill-white/90" />
        ))}
        <circle cx={pose.head.x} cy={pose.head.y} r={10} className="fill-teal-300/90" />
      </svg>

      {steps.length > 0 ? (
        <div className="flex items-center justify-center gap-1.5 px-3 pb-2.5">
          {steps.map((step) => (
            <span
              key={step}
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                step === activeStep ? "bg-primary text-primary-foreground" : "bg-white/10 text-white/70"
              )}
            >
              {step}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}

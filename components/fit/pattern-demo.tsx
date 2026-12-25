"use client"

import { useEffect, useState } from "react"

import { type ExercisePattern, mirrorPose, offsetPose, PATTERNS, type Point, type Pose, poseAt } from "@/lib/fit/pattern"
import { cn } from "@/lib/utils"

const PERIOD_MS = 2200
const GROUND_Y = 234

function limbsOf(pose: Pose): Array<[Point, Point]> {
  return [
    [pose.hip, pose.knee],
    [pose.knee, pose.ankle],
    [pose.shoulder, pose.elbow],
    [pose.elbow, pose.hand],
  ]
}

export function PatternDemo({ pattern, className }: { pattern: ExercisePattern; className?: string }) {
  const [clock, setClock] = useState(0)
  const definition = PATTERNS[pattern]

  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    if (query?.matches) {
      setClock(PERIOD_MS * 0.35)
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
  }, [pattern])

  const progress = (clock % PERIOD_MS) / PERIOD_MS
  const pose = poseAt(pattern, progress)
  const far =
    definition.view === "front"
      ? mirrorPose(pose)
      : { ...offsetPose(pose, 10, 2), ...(pose.far ?? {}) }

  const nearLimbs = limbsOf(pose)
  const farLimbs = limbsOf(far)

  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-slate-950 to-slate-900 ring-1 ring-foreground/10",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 text-[11px]">
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/75">模式示意 · 循环</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/75">{definition.label}</span>
      </div>

      <svg
        viewBox={definition.viewBox}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`${definition.label}动作模式示意`}
      >
        <line
          x1={22}
          y1={GROUND_Y}
          x2={218}
          y2={GROUND_Y}
          stroke="currentColor"
          className="text-white/15"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray="6 6"
        />

        {pattern === "pull" ? (
          <line
            x1={86}
            y1={42}
            x2={154}
            y2={42}
            stroke="currentColor"
            className="text-white/25"
            strokeWidth={4}
            strokeLinecap="round"
          />
        ) : null}

        {farLimbs.map(([from, to], index) => (
          <line
            key={`far-${index}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="currentColor"
            className="text-teal-300/30"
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
          className="text-teal-300/80"
          strokeWidth={8}
          strokeLinecap="round"
        />

        <line
          x1={pose.shoulder.x - 7}
          y1={pose.shoulder.y}
          x2={pose.shoulder.x + 7}
          y2={pose.shoulder.y}
          stroke="currentColor"
          className="text-teal-300/70"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <line
          x1={pose.hip.x - 5}
          y1={pose.hip.y}
          x2={pose.hip.x + 5}
          y2={pose.hip.y}
          stroke="currentColor"
          className="text-teal-300/70"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <line
          x1={pose.shoulder.x}
          y1={pose.shoulder.y}
          x2={pose.head.x}
          y2={pose.head.y}
          stroke="currentColor"
          className="text-teal-300"
          strokeWidth={4}
          strokeLinecap="round"
        />
        {nearLimbs.map(([from, to], index) => (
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
          x1={pose.ankle.x - 5}
          y1={pose.ankle.y}
          x2={pose.ankle.x + 5}
          y2={pose.ankle.y}
          stroke="currentColor"
          className="text-teal-300"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={pose.head.x} cy={pose.head.y} r={8} className="fill-teal-300" />
        {[pose.shoulder, pose.hip, pose.knee, pose.ankle, pose.elbow, pose.hand].map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={3} className="fill-white/85" />
        ))}
      </svg>
      <p className="px-3 pb-2 text-[11px] text-white/55">{definition.hint}</p>
    </div>
  )
}

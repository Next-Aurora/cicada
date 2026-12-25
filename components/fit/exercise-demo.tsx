"use client"

import { ReferencePose } from "@/components/fit/reference-pose"
import { PatternDemo } from "@/components/fit/pattern-demo"
import type { Exercise } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

type Props = {
  exercise?: Exercise
  /** 实时识别阶段，仅深蹲/平板骨架使用。 */
  phase?: string
  className?: string
}

/**
 * 动作示范的统一出口：
 * 1. 有自产/已授权媒体时优先播放；
 * 2. 深蹲/平板保留带阶段高亮的 SVG 骨架；
 * 3. 其余动作按动作模式播放矢量示意；
 * 4. 都没有时给可解释的占位。
 */
export function ExerciseDemo({ exercise, phase, className }: Props) {
  if (!exercise) return <DemoPlaceholder className={className} />

  const media = exercise.media
  if (media?.animation) {
    return (
      <div className={cn("relative min-w-0 overflow-hidden rounded-2xl bg-slate-950 ring-1 ring-foreground/10", className)}>
        <video
          className="h-full w-full object-contain"
          src={media.animation}
          poster={media.thumbnail}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
        />
        {media.attribution ? (
          <span className="absolute right-2 bottom-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white/70">
            {media.attribution}
          </span>
        ) : null}
      </div>
    )
  }

  if (exercise.id === "squat" || exercise.pattern === "squat") {
    return <ReferencePose exerciseId="squat" phase={phase} className={className} />
  }

  if (exercise.id === "plank" || exercise.pattern === "plank") {
    return <ReferencePose exerciseId="plank" phase={phase} className={className} />
  }

  if (exercise.pattern) {
    return <PatternDemo pattern={exercise.pattern} className={className} />
  }

  return <DemoPlaceholder className={className} />
}

function DemoPlaceholder({ className }: { className?: string }) {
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

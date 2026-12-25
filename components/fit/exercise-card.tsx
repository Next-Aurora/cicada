import Link from "next/link"
import { Camera, Repeat } from "lucide-react"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  bodyPartLabel,
  difficultyLabel,
  equipmentLabel,
  exerciseSummary,
  unitLabel,
  viewLabel,
} from "@/lib/fit/exercises"
import type { Exercise } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const supported = exercise.aiStatus === "supported"
  const equipment = exercise.equipment[0] ? equipmentLabel(exercise.equipment[0]) : "徒手"

  return (
    <Link href={`/fit/exercises/${exercise.id}`} className="group block h-full">
      <Card
        className={cn(
          "bg-card/90 ring-foreground/10 h-full border-0 py-0 shadow-sm ring-1 transition duration-300",
          "hover:ring-primary/25 hover:-translate-y-0.5 hover:shadow-md"
        )}
      >
        <div className={cn("relative h-20 bg-gradient-to-br", exercise.accent)}>
          <div className="absolute inset-0 flex items-center justify-between px-4">
            <span className="bg-background/85 text-foreground ring-foreground/10 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1">
              {bodyPartLabel(exercise.bodyPart)}
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium",
                supported ? "bg-primary/15 text-primary" : "bg-background/85 text-muted-foreground"
              )}
            >
              {supported ? (exercise.unit === "seconds" ? "自动计时" : "自动计数") : "手动记录"}
            </span>
          </div>
          <span className="text-foreground/15 absolute right-3 -bottom-3 text-5xl font-black tracking-tight select-none">
            {exercise.englishName.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <CardHeader className="gap-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="group-hover:text-primary text-lg font-semibold transition-colors">
              {exercise.name}
              <span className="text-primary ml-1 inline-block transition group-hover:translate-x-0.5">→</span>
            </CardTitle>
            {exercise.difficulty ? (
              <span className="text-muted-foreground shrink-0 text-xs">{difficultyLabel(exercise.difficulty)}</span>
            ) : null}
          </div>
          <CardDescription className="line-clamp-2 text-sm leading-relaxed">{exerciseSummary(exercise)}</CardDescription>
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
            <span className="inline-flex items-center gap-1">
              <Repeat className="size-3.5" aria-hidden />
              {equipment} · {exercise.unit === "reps" ? "按次数" : "按时长"}（{unitLabel(exercise.unit)}）
            </span>
            {supported ? (
              <span className="inline-flex items-center gap-1">
                <Camera className="size-3.5" aria-hidden />
                {viewLabel(exercise.view)}
              </span>
            ) : null}
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}

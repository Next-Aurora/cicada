import Link from "next/link"
import { ArrowRight, Clock, Layers } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDuration } from "@/lib/fit/date"
import { difficultyLabel } from "@/lib/fit/exercises"
import {
  FOLLOW_PROGRAMS,
  followProgramDurationSec,
  followProgramExercises,
  followProgramWorkCount,
} from "@/lib/fit/programs"
import type { FollowProgram } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

export function FollowLauncher({ limit }: { limit?: number }) {
  const programs = limit ? FOLLOW_PROGRAMS.slice(0, limit) : FOLLOW_PROGRAMS
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {programs.map((program) => (
        <FollowProgramCard key={program.id} program={program} />
      ))}
    </div>
  )
}

export function FollowProgramCard({ program, className }: { program: FollowProgram; className?: string }) {
  const exercises = followProgramExercises(program)
  const duration = formatDuration(followProgramDurationSec(program) * 1000)
  const workCount = followProgramWorkCount(program)

  return (
    <Link href={`/fit/follow/${program.id}`} className={cn("group block h-full", className)}>
      <Card className="bg-card/90 ring-foreground/10 h-full border-0 py-0 shadow-sm ring-1 transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md">
        <div className={cn("relative h-20 bg-gradient-to-br", program.accent)}>
          <div className="absolute inset-0 flex items-center justify-between px-4">
            <span className="bg-background/85 text-foreground ring-foreground/10 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1">
              {difficultyLabel(program.level)}
            </span>
            <span className="bg-background/85 text-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium">
              <Clock className="size-3" aria-hidden />
              {duration}
            </span>
          </div>
          <span className="text-foreground/15 absolute right-3 -bottom-3 text-5xl font-black tracking-tight select-none">
            {program.title.slice(0, 1)}
          </span>
        </div>
        <CardHeader className="gap-1.5">
          <CardTitle className="group-hover:text-primary flex items-center justify-between gap-2 text-lg font-semibold transition-colors">
            {program.title}
            <ArrowRight className="text-primary size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </CardTitle>
          <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">{program.description}</p>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Layers className="size-3.5" aria-hidden />
            {workCount} 个动作段 · 自动切换
          </p>
          <div className="flex flex-wrap gap-1.5">
            {exercises.map((exercise) => (
              <span key={exercise.id} className="bg-muted text-foreground rounded-full px-2 py-0.5 text-[11px]">
                {exercise.name}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

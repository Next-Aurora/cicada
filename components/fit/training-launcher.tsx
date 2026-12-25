"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Activity, ArrowRight, Dumbbell, Flame, Play, ShieldCheck, Timer } from "lucide-react"

import { ExercisePicker } from "@/components/fit/exercise-picker"
import { FollowLauncher } from "@/components/fit/follow-launcher"
import { useFitData } from "@/components/fit/fit-data-provider"
import { LiveTrainer } from "@/components/fit/live-trainer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EXERCISES, getExercise, unitLabel, viewLabel } from "@/lib/fit/exercises"
import { planFromExercise, planFromTemplate, type TrainingPlan } from "@/lib/fit/training"
import type { ExerciseId, SessionRecord } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

export function TrainingLauncher() {
  const { data, hydrated, addSession } = useFitData()
  const router = useRouter()
  const params = useSearchParams()
  const [plan, setPlan] = useState<TrainingPlan | null>(null)
  const initializedRef = useRef(false)

  const paramTemplate = params.get("template")
  const paramExercise = params.get("exercise")

  useEffect(() => {
    if (!hydrated || initializedRef.current) return
    initializedRef.current = true
    if (paramTemplate) {
      const template = data.templates.find((item) => item.id === paramTemplate)
      if (template) setPlan(planFromTemplate(template))
      return
    }
    if (paramExercise) {
      const next = planFromExercise(paramExercise as ExerciseId)
      if (next) setPlan(next)
    }
  }, [hydrated, paramTemplate, paramExercise, data.templates])

  const supported = useMemo(() => EXERCISES.filter((exercise) => exercise.aiStatus === "supported"), [])

  const finish = (session: SessionRecord) => {
    addSession(session)
    router.push(`/fit/history/${session.id}`)
  }

  if (plan) {
    return (
      <LiveTrainer
        plan={plan}
        onFinish={finish}
        onExit={() => {
          setPlan(null)
          router.replace("/fit/train")
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">开始训练</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          选一个动作、模板，或者直接跟练。摄像头画面在本机处理；不能自动记录的动作用手动模式。
        </p>
      </header>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Flame className="text-primary size-4" aria-hidden />
            跟练课程
          </h2>
          <Button render={<Link href="/fit/follow" />} nativeButton={false} size="sm" variant="ghost" className="h-9 touch-manipulation">
            全部课程
            <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>
        <FollowLauncher limit={2} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="text-primary size-4" aria-hidden />
          <h2 className="text-sm font-semibold">能自动记录</h2>
          <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[11px]">本机处理</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {supported.map((exercise) => (
            <Card key={exercise.id} className={cn("bg-gradient-to-br ring-1 ring-foreground/10", exercise.accent)}>
              <CardHeader className="gap-1">
                <CardTitle className="flex items-center justify-between gap-2 text-base">
                  {exercise.name}
                  <span className="bg-background/80 text-muted-foreground rounded-full px-2 py-0.5 text-[11px]">
                    {viewLabel(exercise.view)}视角
                  </span>
                </CardTitle>
                <CardDescription>{exercise.aiNote}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-xs">
                  {exercise.defaultSets} 组 · 每组 {exercise.defaultReps ?? exercise.defaultDuration} {unitLabel(exercise.unit)}
                </p>
                <Button size="sm" className="h-9 touch-manipulation rounded-full" onClick={() => setPlan(planFromExercise(exercise.id))}>
                  <Play className="size-3.5" aria-hidden />
                  开始
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Dumbbell className="text-primary size-4" aria-hidden />
            自由训练
          </h2>
          <Button render={<Link href="/fit/exercises" />} nativeButton={false} size="sm" variant="ghost" className="h-9 touch-manipulation">
            动作库
            <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>
        <div className="border-border/60 bg-card/80 rounded-2xl border p-4">
          <ExercisePicker
            onPick={(exerciseId) => {
              const next = planFromExercise(exerciseId)
              if (next) setPlan(next)
            }}
            limit={24}
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Dumbbell className="text-primary size-4" aria-hidden />
            从模板开始
          </h2>
          <Button render={<Link href="/fit/workouts" />} nativeButton={false} size="sm" variant="ghost" className="h-9 touch-manipulation">
            管理模板
            <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>
        {!hydrated ? (
          <p className="text-muted-foreground text-sm">正在读取本地模板…</p>
        ) : data.templates.length === 0 ? (
          <div className="border-border/70 bg-muted/30 rounded-2xl border border-dashed p-5 text-center">
            <p className="text-sm font-medium">还没有训练模板</p>
            <p className="text-muted-foreground mt-1 text-xs">可以先用上方动作自由训练，或创建一个模板。</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.templates.map((template) => {
              const first = template.items[0] ? getExercise(template.items[0].exerciseId) : undefined
              const sets = template.items.reduce((sum, item) => sum + item.sets, 0)
              return (
                <Card key={template.id} className="bg-card/90 ring-foreground/10 border-0 ring-1">
                  <CardContent className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{template.name}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {template.items.length} 动作 · {sets} 组{first ? ` · ${first.name} 等` : ""}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      className="h-9 shrink-0 touch-manipulation rounded-full"
                      onClick={() => setPlan(planFromTemplate(template))}
                    >
                      <Play className="size-3.5" aria-hidden />
                      开始
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      <div className="border-border/60 bg-muted/20 flex items-start gap-3 rounded-2xl border p-4 text-xs">
        <ShieldCheck className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="space-y-1">
          <p className="text-foreground font-medium">训练前提示</p>
          <p className="text-muted-foreground leading-relaxed">
            全身入镜、光线充足；深蹲和平板支撑侧身对着镜头。第一次使用要联网加载识别模型，之后可直接开始。
          </p>
        </div>
      </div>

      <div className="text-muted-foreground flex items-center gap-2 text-[11px]">
        <Timer className="size-3.5" aria-hidden />
        训练结束后结果只保存在当前浏览器，可在“记录”页查看。
      </div>
    </div>
  )
}

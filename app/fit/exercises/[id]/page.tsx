import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AlertTriangle, ArrowLeft, Camera, Check, ListChecks, Play, Plus, Sparkles, Target } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { categoryLabel, difficultyLabel, EXERCISES, getExercise, unitLabel, viewLabel } from "@/lib/fit/exercises"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return EXERCISES.map((exercise) => ({ id: exercise.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const exercise = getExercise(id)
  if (!exercise) return { title: "动作未找到" }
  return { title: exercise.name, description: exercise.summary }
}

export default async function ExerciseDetailPage({ params }: Props) {
  const { id } = await params
  const exercise = getExercise(id)
  if (!exercise) notFound()

  const supported = exercise.aiStatus === "supported"

  return (
    <div className="space-y-6">
      <Link href="/fit/exercises" className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" aria-hidden />
        返回动作库
      </Link>

      <section className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br p-6 ring-1 ring-foreground/10 sm:p-8", exercise.accent)}>
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="bg-background/85 text-foreground rounded-full px-2.5 py-1 font-medium">{categoryLabel(exercise.category)}</span>
            <span className="bg-background/85 text-foreground rounded-full px-2.5 py-1 font-medium">{difficultyLabel(exercise.difficulty)}</span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 font-medium",
                supported ? "bg-primary text-primary-foreground" : "bg-background/85 text-muted-foreground"
              )}
            >
              {supported ? "AI 支持" : "仅演示 / 手动"}
            </span>
          </div>
          <h1 className="font-heading text-foreground mt-4 text-3xl font-extrabold tracking-tight">{exercise.name}</h1>
          <p className="text-muted-foreground mt-1 text-sm">{exercise.englishName}</p>
          <p className="text-foreground/85 mt-4 text-sm leading-relaxed">{exercise.summary}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              render={<Link href={`/fit/train?exercise=${exercise.id}`} />}
              nativeButton={false}
              className="h-11 touch-manipulation rounded-full px-4 sm:h-9"
            >
              <Play className="size-4" aria-hidden />
              开始训练
            </Button>
            <Button
              render={<Link href={`/fit/workouts/new?exercise=${exercise.id}`} />}
              nativeButton={false}
              variant="outline"
              className="h-11 touch-manipulation rounded-full px-4 sm:h-9"
            >
              <Plus className="size-4" aria-hidden />
              加入模板
            </Button>
          </div>
        </div>
        <span className="text-foreground/10 pointer-events-none absolute -right-4 -bottom-8 text-[9rem] font-black tracking-tighter select-none">
          {exercise.englishName.slice(0, 2).toUpperCase()}
        </span>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ListChecks className="text-primary size-4" aria-hidden />
                动作步骤
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {exercise.steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                      {index + 1}
                    </span>
                    <p className="text-muted-foreground pt-0.5 text-sm leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="text-amber-500 size-4" aria-hidden />
                常见错误
              </CardTitle>
              <CardDescription>训练时优先关注这些动作质量问题。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {exercise.errors.map((error) => (
                <div key={error.code} className="border-border/60 bg-background/60 rounded-xl border p-3">
                  <p className="text-sm font-medium">{error.name}</p>
                  <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{error.correction}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Camera className="text-primary size-4" aria-hidden />
                相机与 AI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <InfoRow label="建议视角" value={viewLabel(exercise.view)} />
              <InfoRow label="计量方式" value={exercise.unit === "reps" ? `按次数（${unitLabel(exercise.unit)}）` : `按时长（${unitLabel(exercise.unit)}）`} />
              <InfoRow label="默认安排" value={`${exercise.defaultSets} 组 · ${exercise.restSeconds} 秒休息`} />
              <div
                className={cn(
                  "rounded-xl border p-3 text-xs leading-relaxed",
                  supported ? "border-primary/25 bg-primary/5" : "border-border/60 bg-muted/30"
                )}
              >
                <p className="text-foreground flex items-center gap-1.5 font-medium">
                  <Sparkles className="size-3.5" aria-hidden />
                  {supported ? "本地 AI 已开放" : "AI 评估未开放"}
                </p>
                <p className="text-muted-foreground mt-1">{exercise.aiNote}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="text-primary size-4" aria-hidden />
                重点关注
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">主要肌群</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {exercise.muscles.map((muscle) => (
                    <span key={muscle} className="bg-muted text-foreground rounded-full px-2 py-0.5 text-xs">
                      {muscle}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">评估指标</p>
                <ul className="mt-1.5 space-y-1">
                  {exercise.metrics.map((metric) => (
                    <li key={metric} className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <Check className="text-primary size-3.5" aria-hidden />
                      {metric}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">动作提示</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {exercise.cues.map((cue) => (
                    <span key={cue} className="border-border/60 rounded-full border px-2 py-0.5 text-xs">
                      {cue}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="text-foreground text-right text-xs font-medium">{value}</span>
    </div>
  )
}

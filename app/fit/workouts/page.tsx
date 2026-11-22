"use client"

import Link from "next/link"
import { CalendarPlus, Dumbbell, Pencil, Play, Plus, Trash2 } from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getExercise } from "@/lib/fit/exercises"

export default function WorkoutsPage() {
  const { data, hydrated, deleteTemplate } = useFitData()

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-primary text-xs font-semibold tracking-wide">WORKOUT TEMPLATES</p>
          <h1 className="font-heading text-foreground mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">训练模板</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
            把动作、组数、次数与休息编排成模板。模板保存在本浏览器，可随时开始训练。
          </p>
        </div>
        <Button render={<Link href="/fit/workouts/new" />} nativeButton={false} className="h-10 touch-manipulation rounded-full px-4">
          <Plus className="size-4" aria-hidden />
          新建模板
        </Button>
      </header>

      {!hydrated ? (
        <p className="text-muted-foreground text-sm">正在读取本地模板…</p>
      ) : data.templates.length === 0 ? (
        <Card className="bg-card/80 ring-foreground/10 border-0 ring-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Dumbbell className="text-primary size-4" aria-hidden />
              还没有模板
            </CardTitle>
            <CardDescription>从动作库挑选动作，设置组数和次数即可创建。</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button render={<Link href="/fit/workouts/new" />} nativeButton={false} className="h-10 touch-manipulation rounded-full">
              创建第一个模板
            </Button>
            <Button
              render={<Link href="/fit/exercises" />}
              nativeButton={false}
              variant="outline"
              className="h-10 touch-manipulation rounded-full"
            >
              浏览动作库
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.templates.map((template) => {
            const totalSets = template.items.reduce((sum, item) => sum + item.sets, 0)
            return (
              <li key={template.id}>
                <Card className="bg-card/90 ring-foreground/10 h-full border-0 ring-1">
                  <CardHeader className="gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="truncate text-lg font-semibold">{template.name}</CardTitle>
                        <CardDescription className="mt-1 line-clamp-2">
                          {template.description || "未填写说明"}
                        </CardDescription>
                      </div>
                      <span className="bg-primary/10 text-primary shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium">
                        {template.items.length} 动作
                      </span>
                    </div>
                    <p className="text-muted-foreground text-xs">共 {totalSets} 组</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      {template.items.slice(0, 5).map((item) => {
                        const exercise = getExercise(item.exerciseId)
                        return (
                          <div key={item.id} className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
                            <span className="truncate">{exercise?.name ?? item.exerciseId}</span>
                            <span className="shrink-0">
                              {item.sets} 组 ×{" "}
                              {item.targetDuration
                                ? `${item.targetDuration} 秒`
                                : `${item.targetReps ?? 0} 次`}
                            </span>
                          </div>
                        )
                      })}
                      {template.items.length > 5 ? (
                        <p className="text-muted-foreground text-xs">还有 {template.items.length - 5} 个动作…</p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        render={<Link href={`/fit/train?template=${template.id}`} />}
                        nativeButton={false}
                        size="sm"
                        className="h-9 touch-manipulation rounded-full"
                      >
                        <Play className="size-3.5" aria-hidden />
                        开始
                      </Button>
                      <Button
                        render={<Link href={`/fit/workouts/${template.id}`} />}
                        nativeButton={false}
                        size="sm"
                        variant="outline"
                        className="h-9 touch-manipulation rounded-full"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive h-9 touch-manipulation rounded-full"
                        onClick={() => {
                          if (window.confirm(`删除模板「${template.name}」？相关日程也会一并删除。`)) {
                            deleteTemplate(template.id)
                          }
                        }}
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        删除
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <div className="border-border/60 bg-muted/20 flex items-start gap-3 rounded-2xl border p-4 text-xs">
        <CalendarPlus className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
        <p className="text-muted-foreground leading-relaxed">
          创建模板后，可以到 <Link href="/fit/calendar" className="text-primary hover:underline">日程</Link> 页面安排单次或每周训练。
        </p>
      </div>
    </div>
  )
}

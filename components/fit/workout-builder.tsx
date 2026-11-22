"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowDown, ArrowLeft, ArrowUp, Check, Dumbbell, Plus, Save, Sparkles, Trash2 } from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { defaultTarget, EXERCISES, getExercise, unitLabel } from "@/lib/fit/exercises"
import { createTemplate, createWorkoutItem } from "@/lib/fit/store"
import type { ExerciseId, WorkoutItem } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

export function WorkoutBuilder({ templateId, initialExerciseId }: { templateId?: string; initialExerciseId?: ExerciseId }) {
  const { data, hydrated, addTemplate, updateTemplate } = useFitData()
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [items, setItems] = useState<WorkoutItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState("")

  const template = useMemo(
    () => (templateId ? data.templates.find((item) => item.id === templateId) : undefined),
    [data.templates, templateId]
  )

  useEffect(() => {
    if (!hydrated || loaded) return
    if (templateId) {
      if (template) {
        setName(template.name)
        setDescription(template.description)
        setItems(template.items)
      }
    } else {
      const exercise = initialExerciseId ? getExercise(initialExerciseId) : undefined
      if (exercise) {
        setName(`${exercise.name}训练`)
        setItems([createWorkoutItem(exercise.id)])
      }
    }
    setLoaded(true)
  }, [hydrated, loaded, templateId, template, initialExerciseId])

  const addExercise = (exerciseId: ExerciseId) => {
    setItems((prev) => [...prev, createWorkoutItem(exerciseId)])
    setError("")
  }

  const updateItem = (id: string, patch: Partial<WorkoutItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const moveItem = (index: number, delta: number) => {
    setItems((prev) => {
      const next = [...prev]
      const target = index + delta
      if (target < 0 || target >= next.length) return prev
      const [item] = next.splice(index, 1)
      if (item) next.splice(target, 0, item)
      return next
    })
  }

  const save = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      setError("请填写模板名称")
      return
    }
    if (items.length === 0) {
      setError("至少添加一个动作")
      return
    }
    if (items.some((item) => item.sets < 1 || item.restSeconds < 0)) {
      setError("组数至少为 1，休息时间不能为负数")
      return
    }
    if (items.some((item) => (item.targetReps ?? 0) < 1 && (item.targetDuration ?? 0) < 1)) {
      setError("每个动作都需要设置目标次数或时长")
      return
    }

    if (templateId && template) {
      updateTemplate({ ...template, name: trimmed, description: description.trim(), items })
    } else {
      const base = createTemplate(trimmed)
      addTemplate({ ...base, description: description.trim(), items })
    }
    router.push("/fit/workouts")
  }

  if (hydrated && templateId && !template) {
    return (
      <Card className="bg-card/80 ring-foreground/10 border-0 ring-1">
        <CardHeader>
          <CardTitle className="text-base">模板不存在</CardTitle>
          <CardDescription>它可能已被删除，或只存在于另一个浏览器。</CardDescription>
        </CardHeader>
        <CardContent>
          <Button render={<Link href="/fit/workouts" />} nativeButton={false} variant="outline" className="rounded-full">
            返回模板列表
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/fit/workouts" className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm">
          <ArrowLeft className="size-4" aria-hidden />
          返回模板
        </Link>
        <h1 className="font-heading text-foreground mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {templateId ? "编辑模板" : "新建模板"}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">设置动作顺序、组数、次数或时长，以及组间休息。</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-4">
          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader>
              <CardTitle className="text-base">模板信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="template-name">名称</Label>
                <Input
                  id="template-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="例如：下肢力量 A"
                  maxLength={60}
                  className="h-10 sm:h-8"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="template-desc">说明（可选）</Label>
                <Input
                  id="template-desc"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="例如：热身 5 分钟后完成 3 轮"
                  maxLength={120}
                  className="h-10 sm:h-8"
                />
              </div>
              <div className="lg:hidden">
                <p className="text-muted-foreground mb-1.5 text-xs font-medium">快速添加动作</p>
                <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                  {EXERCISES.map((exercise) => (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => addExercise(exercise.id)}
                      className="border-border/60 bg-background flex min-h-10 shrink-0 touch-manipulation items-center gap-1.5 rounded-full border px-3 text-xs font-medium"
                    >
                      <Plus className="text-primary size-3.5" aria-hidden />
                      {exercise.name}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {items.length === 0 ? (
              <div className="border-border/70 bg-muted/30 rounded-2xl border border-dashed p-6 text-center">
                <Dumbbell className="text-muted-foreground mx-auto size-6" aria-hidden />
                <p className="mt-2 text-sm font-medium">还没有动作</p>
                <p className="text-muted-foreground mt-1 text-xs">从动作库添加动作，或从动作详情页点击“加入模板”。</p>
              </div>
            ) : (
              items.map((item, index) => {
                const exercise = getExercise(item.exerciseId)
                if (!exercise) return null
                const supported = exercise.aiStatus === "supported"
                return (
                  <Card key={item.id} className="bg-card/90 ring-foreground/10 border-0 ring-1">
                    <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                      <div className="min-w-0">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <span className="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                            {index + 1}
                          </span>
                          <span className="truncate">{exercise.name}</span>
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {exercise.unit === "reps" ? "按次数" : "按时长"} · {unitLabel(exercise.unit)}
                        </CardDescription>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="touch-manipulation"
                          onClick={() => moveItem(index, -1)}
                          disabled={index === 0}
                          aria-label="上移"
                        >
                          <ArrowUp className="size-4" aria-hidden />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="touch-manipulation"
                          onClick={() => moveItem(index, 1)}
                          disabled={index === items.length - 1}
                          aria-label="下移"
                        >
                          <ArrowDown className="size-4" aria-hidden />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive touch-manipulation"
                          onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))}
                          aria-label="移除动作"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <NumberField
                        label="组数"
                        value={item.sets}
                        min={1}
                        max={20}
                        onChange={(value) => updateItem(item.id, { sets: value })}
                      />
                      {exercise.unit === "reps" ? (
                        <NumberField
                          label="每组次数"
                          value={item.targetReps ?? defaultTarget(exercise)}
                          min={1}
                          max={200}
                          onChange={(value) => updateItem(item.id, { targetReps: value })}
                        />
                      ) : (
                        <NumberField
                          label="每组秒数"
                          value={item.targetDuration ?? defaultTarget(exercise)}
                          min={1}
                          max={600}
                          onChange={(value) => updateItem(item.id, { targetDuration: value })}
                        />
                      )}
                      <NumberField
                        label="组间休息（秒）"
                        value={item.restSeconds}
                        min={0}
                        max={600}
                        onChange={(value) => updateItem(item.id, { restSeconds: value })}
                      />
                      <div className="flex flex-col justify-end">
                        <span className="text-muted-foreground mb-1 text-xs">AI 辅助</span>
                        <button
                          type="button"
                          disabled={!supported}
                          onClick={() => updateItem(item.id, { aiEnabled: !item.aiEnabled })}
                          className={cn(
                            "flex h-8 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors",
                            !supported && "border-border/60 text-muted-foreground cursor-not-allowed opacity-60",
                            supported && item.aiEnabled
                              ? "border-primary/30 bg-primary/10 text-primary"
                              : "border-input bg-background text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <Sparkles className="size-3.5" aria-hidden />
                          {supported ? (item.aiEnabled ? "已开启" : "已关闭") : "不可用"}
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>

          {error ? <p className="text-destructive text-sm">{error}</p> : null}

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} className="h-10 touch-manipulation rounded-full px-4">
              <Save className="size-4" aria-hidden />
              保存模板
            </Button>
            <Button
              render={<Link href="/fit/workouts" />}
              nativeButton={false}
              variant="outline"
              className="h-10 touch-manipulation rounded-full"
            >
              取消
            </Button>
          </div>
        </div>

        <aside className="hidden space-y-3 lg:sticky lg:top-28 lg:block lg:self-start">
          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader>
              <CardTitle className="text-base">添加动作</CardTitle>
              <CardDescription>点击加入，可重复添加同一动作。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {EXERCISES.map((exercise) => (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => addExercise(exercise.id)}
                  className="border-border/60 hover:bg-muted/50 flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{exercise.name}</p>
                    <p className="text-muted-foreground text-[11px]">
                      {exercise.unit === "reps" ? "按次数" : "按时长"} ·{" "}
                      {exercise.aiStatus === "supported" ? "AI 支持" : "手动"}
                    </p>
                  </div>
                  <Plus className="text-primary size-4 shrink-0" aria-hidden />
                </button>
              ))}
            </CardContent>
          </Card>
          <div className="border-border/60 bg-muted/20 rounded-2xl border p-3 text-xs leading-relaxed">
            <p className="text-foreground flex items-center gap-1.5 font-medium">
              <Check className="text-primary size-3.5" aria-hidden />
              小提示
            </p>
            <p className="text-muted-foreground mt-1">
              未通过 AI 验收的动作只能手动计数/计时，模板中会明确标记，不会伪装成 AI 已支持。
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="space-y-1">
      <span className="text-muted-foreground text-xs">{label}</span>
      <Input
        type="number"
        inputMode="numeric"
        value={value}
        min={min}
        max={max}
        className="h-10 sm:h-8"
        onChange={(event) => {
          const next = Number(event.target.value)
          onChange(Number.isFinite(next) ? Math.min(max, Math.max(min, Math.round(next))) : min)
        }}
      />
    </div>
  )
}

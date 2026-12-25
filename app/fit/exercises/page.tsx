"use client"

import { useEffect, useMemo, useState } from "react"
import { Search } from "lucide-react"

import { ExerciseCard } from "@/components/fit/exercise-card"
import { Input } from "@/components/ui/input"
import { CATALOG_META, categoryLabel, equipmentOptions, EXERCISES, filterExercises } from "@/lib/fit/exercises"
import type { ExerciseCategory } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 24
const CATEGORIES: Array<ExerciseCategory | "all"> = ["all", "lower-body", "core", "upper-body", "full-body"]

export default function ExercisesPage() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<ExerciseCategory | "all">("all")
  const [equipment, setEquipment] = useState("all")
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const equipmentChoices = useMemo(() => equipmentOptions(), [])
  const exercises = useMemo(
    () => filterExercises({ query, category, equipment }),
    [query, category, equipment]
  )
  const visible = exercises.slice(0, visibleCount)

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [query, category, equipment])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">动作库</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          {EXERCISES.length} 个动作，其中 {CATALOG_META.count} 个来自开源数据集。深蹲和平板支撑能自动计数，其他动作手动记录。
        </p>
      </header>

      <div className="border-border/60 bg-card/80 space-y-3 rounded-2xl border p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" aria-hidden />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索动作、肌群或器械…"
              className="h-10 pl-8 sm:h-8"
              aria-label="搜索动作"
            />
          </div>
          <select
            value={equipment}
            onChange={(event) => setEquipment(event.target.value)}
            className="border-input bg-background h-10 rounded-lg border px-2 text-base sm:h-8 sm:text-sm"
            aria-label="按器械筛选"
          >
            <option value="all">全部器械</option>
            {equipmentChoices.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}（{item.count}）
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "min-h-9 touch-manipulation rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                category === item
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              )}
            >
              {item === "all" ? "全部" : categoryLabel(item)}
            </button>
          ))}
        </div>
      </div>

      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
        <p>
          共 {exercises.length} 个动作
          {exercises.length > visible.length ? `，已显示 ${visible.length} 个` : ""}
        </p>
        <p>示范画面与中文动作名仍在补充，先按分步说明练习。</p>
      </div>

      {exercises.length === 0 ? (
        <div className="border-border/70 bg-muted/30 rounded-2xl border border-dashed p-8 text-center">
          <p className="text-sm font-medium">没有匹配的动作</p>
          <p className="text-muted-foreground mt-1 text-xs">试试清空搜索或切换分类。</p>
        </div>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((exercise) => (
              <li key={exercise.id}>
                <ExerciseCard exercise={exercise} />
              </li>
            ))}
          </ul>
          {visible.length < exercises.length ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="border-border/60 bg-card hover:bg-muted/50 min-h-10 touch-manipulation rounded-full border px-5 text-sm font-medium transition-colors"
              >
                加载更多（还有 {exercises.length - visible.length} 个）
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

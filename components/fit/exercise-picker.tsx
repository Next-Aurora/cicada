"use client"

import { useMemo, useState } from "react"
import { Plus, Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { bodyPartLabel, equipmentLabel, filterExercises } from "@/lib/fit/exercises"
import type { ExerciseCategory } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

type ExercisePickerProps = {
  onPick: (exerciseId: string) => void
  /** 最多展示多少条匹配结果，默认 40。 */
  limit?: number
  /** 是否展示分类筛选，默认展示。 */
  showFilters?: boolean
  className?: string
}

const CATEGORIES: Array<ExerciseCategory | "all"> = ["all", "lower-body", "core", "upper-body", "full-body"]
const CATEGORY_LABELS: Record<ExerciseCategory | "all", string> = {
  all: "全部",
  "lower-body": "下肢",
  core: "核心",
  "upper-body": "上肢",
  "full-body": "全身",
}

export function ExercisePicker({ onPick, limit = 40, showFilters = true, className }: ExercisePickerProps) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<ExerciseCategory | "all">("all")

  const matches = useMemo(() => filterExercises({ query, category }), [query, category])
  const visible = matches.slice(0, limit)

  return (
    <div className={cn("space-y-3", className)}>
      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" aria-hidden />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索动作、肌群或器械…"
          className="h-10 pl-8 sm:h-9"
          aria-label="搜索动作"
        />
      </div>

      {showFilters ? (
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "min-h-8 touch-manipulation rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                category === item
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              )}
            >
              {CATEGORY_LABELS[item]}
            </button>
          ))}
        </div>
      ) : null}

      <div className="max-h-80 space-y-1.5 overflow-y-auto pr-0.5">
        {visible.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-xs">没有匹配的动作，换个关键词试试。</p>
        ) : (
          visible.map((exercise) => {
            const equipment = exercise.equipment[0] ? equipmentLabel(exercise.equipment[0]) : "徒手"
            return (
              <button
                key={exercise.id}
                type="button"
                onClick={() => onPick(exercise.id)}
                className="border-border/60 hover:bg-muted/50 flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{exercise.name}</p>
                  <p className="text-muted-foreground text-[11px]">
                    {bodyPartLabel(exercise.bodyPart)} · {equipment}
                    {exercise.aiStatus === "supported" ? " · 可自动计数" : ""}
                  </p>
                </div>
                <Plus className="text-primary size-4 shrink-0" aria-hidden />
              </button>
            )
          })
        )}
      </div>

      <p className="text-muted-foreground text-[11px]">
        共 {matches.length} 个匹配
        {matches.length > visible.length ? `，先显示前 ${visible.length} 个` : ""}
      </p>
    </div>
  )
}

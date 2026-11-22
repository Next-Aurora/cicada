"use client"

import { useMemo, useState } from "react"
import { Search, Sparkles } from "lucide-react"

import { ExerciseCard } from "@/components/fit/exercise-card"
import { Input } from "@/components/ui/input"
import { categoryLabel, filterExercises } from "@/lib/fit/exercises"
import type { Difficulty, ExerciseCategory } from "@/lib/fit/types"
import { cn } from "@/lib/utils"

const CATEGORIES: Array<ExerciseCategory | "all"> = ["all", "lower-body", "core", "upper-body", "full-body"]
const DIFFICULTIES: Array<Difficulty | "all"> = ["all", "beginner", "intermediate", "advanced"]
const DIFFICULTY_LABELS: Record<Difficulty | "all", string> = {
  all: "全部难度",
  beginner: "入门",
  intermediate: "进阶",
  advanced: "高阶",
}

export default function ExercisesPage() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<ExerciseCategory | "all">("all")
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all")

  const exercises = useMemo(
    () => filterExercises({ query, category, difficulty }),
    [query, category, difficulty]
  )

  return (
    <div className="space-y-6">
      <header>
        <p className="text-primary text-xs font-semibold tracking-wide">EXERCISE LIBRARY</p>
        <h1 className="font-heading text-foreground mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">动作库</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          5 个基础动作。深蹲与平板支撑已经开放本地 AI 评估；其余动作先提供动作说明与手动记录。
        </p>
      </header>

      <div className="border-border/60 bg-card/80 space-y-3 rounded-2xl border p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" aria-hidden />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索动作或肌群…"
              className="h-10 pl-8 sm:h-8"
              aria-label="搜索动作"
            />
          </div>
          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value as Difficulty | "all")}
            className="border-input bg-background h-10 rounded-lg border px-2 text-base sm:h-8 sm:text-sm"
            aria-label="按难度筛选"
          >
            {DIFFICULTIES.map((item) => (
              <option key={item} value={item}>
                {DIFFICULTY_LABELS[item]}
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

      <div className="text-muted-foreground flex items-center gap-2 text-xs">
        <Sparkles className="size-3.5" aria-hidden />
        共 {exercises.length} 个动作
      </div>

      {exercises.length === 0 ? (
        <div className="border-border/70 bg-muted/30 rounded-2xl border border-dashed p-8 text-center">
          <p className="text-sm font-medium">没有匹配的动作</p>
          <p className="text-muted-foreground mt-1 text-xs">试试清空搜索或切换分类。</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((exercise) => (
            <li key={exercise.id}>
              <ExerciseCard exercise={exercise} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

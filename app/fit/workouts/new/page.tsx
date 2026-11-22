"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"

import { WorkoutBuilder } from "@/components/fit/workout-builder"
import { getExercise } from "@/lib/fit/exercises"
import type { ExerciseId } from "@/lib/fit/types"

function NewWorkoutInner() {
  const params = useSearchParams()
  const exercise = getExercise(params.get("exercise") ?? undefined)
  return <WorkoutBuilder initialExerciseId={exercise?.id as ExerciseId | undefined} />
}

export default function NewWorkoutPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground text-sm">加载中…</p>}>
      <NewWorkoutInner />
    </Suspense>
  )
}

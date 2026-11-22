"use client"

import { Suspense } from "react"

import { TrainingLauncher } from "@/components/fit/training-launcher"

export default function TrainPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground text-sm">正在准备训练…</p>}>
      <TrainingLauncher />
    </Suspense>
  )
}

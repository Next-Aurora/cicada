"use client"

import { useParams } from "next/navigation"

import { WorkoutBuilder } from "@/components/fit/workout-builder"

export default function EditWorkoutPage() {
  const params = useParams<{ id: string }>()
  const id = typeof params.id === "string" ? params.id : params.id?.[0]
  return <WorkoutBuilder templateId={id} />
}

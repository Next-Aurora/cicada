"use client"

import "./diet-checkin-seal.css"

import { useI18n } from "@/components/locale-provider"
import { dietCheckinSeal } from "@/lib/diet/checkin-seal"

export function dietCheckinSealPadClass(streakDays: number) {
  return dietCheckinSeal(streakDays) ? "pt-8" : ""
}

export function DietCheckinSeal({ streakDays }: { streakDays: number }) {
  const { m } = useI18n()
  const seal = dietCheckinSeal(streakDays)
  if (!seal) return null

  const label = seal === "seven" ? m.diet.sealSeven : seal === "three" ? m.diet.sealThree : m.diet.sealToday

  return (
    <span className="diet-checkin-seal" aria-label={label}>
      {label}
    </span>
  )
}

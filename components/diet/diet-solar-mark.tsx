"use client"

import "./diet-solar-mark.css"

import { useI18n } from "@/components/locale-provider"
import { dietSolarSeason } from "@/lib/diet/solar-skin"
import { isDietSolarTerm } from "@/lib/diet/time"

export function dietSolarCardClass(term: string) {
  return `diet-solar-card diet-solar-${dietSolarSeason(term)}`
}

export function DietSolarMotif() {
  return <span aria-hidden className="diet-solar-motif" />
}

export function DietSolarLine({ term }: { term: string }) {
  const { m } = useI18n()
  const line = isDietSolarTerm(term) ? m.diet.solarLines[term] : ""
  if (!line) return null
  return (
    <p className="diet-solar-line text-muted-foreground relative mx-auto px-6 text-center text-xs leading-relaxed">
      {line}
    </p>
  )
}

"use client"

import "./diet-reveal.css"

import { DietCheckinSeal, dietCheckinSealPadClass } from "@/components/diet/diet-checkin-seal"
import { dietSolarCardClass, DietSolarLine, DietSolarMotif } from "@/components/diet/diet-solar-mark"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { DietTodayReading } from "@/lib/diet/types"

type DietRevealCopy = {
  pendingTitle: string
  pendingLead: string
  dayStem: string
  revealSkip: string
}

export function DietRevealCard({
  result,
  sceneLabel,
  copy,
  streakDays = 0,
  onSkip,
}: {
  result: DietTodayReading
  sceneLabel: string
  copy: DietRevealCopy
  streakDays?: number
  onSkip: () => void
}) {
  const pendingMeta = `${result.date} · ${result.solarTerm} · ${copy.dayStem}${result.dayStem}`
  const readyMeta = `${pendingMeta} · ${sceneLabel}`

  return (
    <button
      type="button"
      className="mt-8 w-full touch-manipulation text-left"
      onClick={onSkip}
      aria-label={copy.revealSkip}
    >
      <div className="diet-reveal-stage">
        <div className="diet-reveal-card">
          <Card
            className={`diet-reveal-face bg-card ring-primary/20 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1 ${dietSolarCardClass(result.solarTerm)}`}
          >
            <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
            <DietSolarMotif />
            <DietCheckinSeal streakDays={streakDays} />
            <CardHeader className={`relative items-center gap-3 ${dietCheckinSealPadClass(streakDays)}`}>
              <p className="text-muted-foreground text-xs tracking-wide">{pendingMeta}</p>
              <CardTitle className="text-foreground text-2xl font-semibold">{copy.pendingTitle}</CardTitle>
              <CardDescription className="text-foreground/85 max-w-sm text-sm leading-relaxed sm:text-base">
                {copy.pendingLead}
              </CardDescription>
              <DietSolarLine term={result.solarTerm} />
            </CardHeader>
          </Card>
          <Card
            className={`diet-reveal-face diet-reveal-back bg-card ring-primary/20 overflow-hidden border-0 py-8 text-center shadow-md ring-1 ${dietSolarCardClass(result.solarTerm)}`}
          >
            <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
            <DietSolarMotif />
            <DietCheckinSeal streakDays={streakDays} />
            <CardHeader className={`relative items-center gap-3 ${dietCheckinSealPadClass(streakDays)}`}>
              <p className="text-muted-foreground text-xs tracking-wide">{readyMeta}</p>
              <CardTitle className="text-foreground text-2xl font-semibold">{result.reading.cardTitle}</CardTitle>
              <CardDescription className="text-foreground max-w-md text-sm leading-relaxed sm:text-base">
                {result.reading.energySummary}
              </CardDescription>
              <DietSolarLine term={result.solarTerm} />
            </CardHeader>
          </Card>
        </div>
      </div>
      <p className="text-muted-foreground mt-3 text-center text-xs">{copy.revealSkip}</p>
    </button>
  )
}

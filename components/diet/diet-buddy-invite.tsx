"use client"

import { useMemo } from "react"

import { dietSolarCardClass, DietSolarLine, DietSolarMotif } from "@/components/diet/diet-solar-mark"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { resolveDietDate, resolveSolarTerm } from "@/lib/diet/time"

export function DietBuddyInvite({
  sceneLabel,
  hostHint,
  title,
  lead,
}: {
  sceneLabel: string
  hostHint?: string
  title: string
  lead: string
}) {
  const solarTerm = useMemo(() => resolveSolarTerm(resolveDietDate()), [])
  const meta = hostHint ? `${sceneLabel} · ${hostHint}` : sceneLabel

  return (
    <Card
      className={`bg-card ring-primary/20 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1 ${dietSolarCardClass(solarTerm)}`}
    >
      <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
      <DietSolarMotif />
      <CardHeader className="relative items-center gap-3">
        <p className="text-muted-foreground text-xs tracking-wide">{meta}</p>
        <CardTitle className="text-foreground text-2xl font-semibold">{title}</CardTitle>
        <CardDescription className="text-foreground/85 max-w-sm text-sm leading-relaxed sm:text-base">
          {lead}
        </CardDescription>
        <DietSolarLine term={solarTerm} />
      </CardHeader>
    </Card>
  )
}

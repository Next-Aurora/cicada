"use client"

import { useMemo, useState } from "react"

import { DietBuddyCreate } from "@/components/diet/diet-buddy-create"
import { DietCheckin } from "@/components/diet/diet-checkin"
import { DietErase } from "@/components/diet/diet-erase"
import { DietProfile } from "@/components/diet/diet-profile"
import { DietShareCreate } from "@/components/diet/diet-share-create"
import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DIET_SCENES, type DietSceneTag, type DietTodayReading } from "@/lib/diet/types"
import { cn } from "@/lib/utils"

type ViewState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "care"; message: string }
  | { kind: "error"; message: string }
  | { kind: "ready"; result: DietTodayReading }

export function DietToday() {
  const { m } = useI18n()
  const copy = m.diet
  const [sceneTag, setSceneTag] = useState<DietSceneTag>("daily_anchor")
  const [note, setNote] = useState("")
  const [view, setView] = useState<ViewState>({ kind: "idle" })

  const sceneLabel = useMemo(
    () => ({
      daily_anchor: copy.sceneDaily,
      tea: copy.sceneTea,
      meal: copy.sceneMeal,
      rescue: copy.sceneRescue,
    }),
    [copy]
  )

  async function draw() {
    setView({ kind: "loading" })
    try {
      const response = await fetch("/api/diet/readings/today", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sceneTag, note }),
      })
      const payload = (await response.json()) as
        | ({ ok: true } & DietTodayReading)
        | { ok: false; code?: string; message?: string }

      if (!payload.ok) {
        if (payload.code === "SAFETY_INTERVENTION") {
          setView({ kind: "care", message: payload.message || copy.careFallback })
          return
        }
        setView({ kind: "error", message: payload.message || copy.error })
        return
      }

      setView({
        kind: "ready",
        result: {
          date: payload.date,
          sceneTag: payload.sceneTag,
          solarTerm: payload.solarTerm,
          dayStem: payload.dayStem,
          source: payload.source,
          variantId: payload.variantId,
          reading: payload.reading,
        },
      })
    } catch {
      setView({ kind: "error", message: copy.error })
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8 sm:px-8">
      <header className="animate-[fade-up_0.7s_ease-out_both] text-center">
        <p className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide">
          <span aria-hidden className="bg-primary size-1.5 rounded-full" />
          {copy.eyebrow}
        </p>
        <h1 className="font-heading text-foreground/80 mt-6 text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
          {copy.headline}
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base">{copy.lead}</p>
      </header>

      <section className="mt-8 space-y-4">
        <div className="flex flex-wrap justify-center gap-2">
          {DIET_SCENES.map((scene) => (
            <Button
              key={scene}
              type="button"
              variant={sceneTag === scene ? "default" : "outline"}
              className="h-11 touch-manipulation rounded-full px-4"
              onClick={() => setSceneTag(scene)}
            >
              {sceneLabel[scene]}
            </Button>
          ))}
        </div>

        <label className="block space-y-2">
          <span className="text-muted-foreground text-sm">{copy.noteLabel}</span>
          <Input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={200}
            placeholder={copy.notePlaceholder}
            className="h-11 rounded-xl"
          />
        </label>

        <Button type="button" className="h-11 w-full touch-manipulation rounded-full" onClick={() => void draw()}>
          {view.kind === "loading" ? copy.drawing : copy.draw}
        </Button>
      </section>

      {view.kind === "care" ? (
        <Card className="bg-card ring-primary/20 mt-8 border-0 shadow-md ring-1">
          <CardHeader>
            <CardTitle className="text-lg font-medium">{copy.careTitle}</CardTitle>
            <CardDescription className="text-sm leading-relaxed">{view.message}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {view.kind === "error" ? (
        <p className="bg-destructive/10 text-destructive mt-8 rounded-xl px-4 py-3 text-sm">{view.message}</p>
      ) : null}

      {view.kind === "ready" ? (
        <article className="mt-8 space-y-4">
          <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
            <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
            <CardHeader className="gap-3">
              <p className="text-muted-foreground text-xs tracking-wide">
                {view.result.date} · {view.result.solarTerm} · {copy.dayStem}
                {view.result.dayStem} · {sceneLabel[view.result.sceneTag]}
              </p>
              <CardTitle className="text-foreground text-xl font-semibold">{view.result.reading.cardTitle}</CardTitle>
              <CardDescription className="text-sm leading-relaxed sm:text-base">
                {view.result.reading.energySummary}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="space-y-3">
                {view.result.reading.mealGuidance.map((line, index) => (
                  <li key={line} className="flex gap-3 text-sm leading-relaxed">
                    <span className="text-primary font-semibold">0{index + 1}</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ol>
              <div className="bg-muted/60 rounded-xl px-4 py-3">
                <p className="text-muted-foreground text-xs">{copy.actionLabel}</p>
                <p className="mt-1 text-sm leading-relaxed">{view.result.reading.antiBingeAction}</p>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">{view.result.reading.closingNote}</p>
              <DietShareCreate reading={view.result} />
            </CardContent>
          </Card>
        </article>
      ) : null}

      <DietCheckin />

      <DietBuddyCreate />

      <DietProfile />

      <DietErase />

      <p className={cn("text-muted-foreground mt-6 text-center text-xs leading-relaxed")}>{copy.disclaimer}</p>
    </main>
  )
}

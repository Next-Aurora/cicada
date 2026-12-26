"use client"

import { useEffect, useMemo, useState } from "react"

import { DietBirthForm } from "@/components/diet/diet-birth-form"
import { DietBuddyCreate } from "@/components/diet/diet-buddy-create"
import { DietCheckin } from "@/components/diet/diet-checkin"
import { DietCheckinSeal, dietCheckinSealPadClass } from "@/components/diet/diet-checkin-seal"
import { DietErase } from "@/components/diet/diet-erase"
import { DietLifeCard } from "@/components/diet/diet-life-card"
import { DietProfile } from "@/components/diet/diet-profile"
import { DietReadingResult } from "@/components/diet/diet-reading-result"
import { DietRevealCard } from "@/components/diet/diet-reveal"
import { dietSolarCardClass, DietSolarLine, DietSolarMotif } from "@/components/diet/diet-solar-mark"
import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { type DietBirthRecord, readDietBirthStore, writeDietBirthStore } from "@/lib/diet/birth-store"
import { isDietLifePathNumber } from "@/lib/diet/life-path"
import { isDietSceneTag, resolveDayStem, resolveDietDate, resolveSolarTerm } from "@/lib/diet/time"
import { DIET_SCENES, type DietSceneTag, type DietTodayReading } from "@/lib/diet/types"
import { cn } from "@/lib/utils"

const READING_STORE_KEY = "diet-today-reading"

type ViewState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "revealing"; result: DietTodayReading }
  | { kind: "care"; message: string }
  | { kind: "error"; message: string }
  | { kind: "ready"; result: DietTodayReading }

type BirthState = { kind: "loading" } | { kind: "missing" } | { kind: "ready"; record: DietBirthRecord }

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function isTodayReading(value: unknown, date: string): value is DietTodayReading {
  if (!value || typeof value !== "object") return false
  const reading = value as DietTodayReading
  return (
    reading.date === date &&
    isDietSceneTag(reading.sceneTag) &&
    typeof reading.solarTerm === "string" &&
    typeof reading.dayStem === "string" &&
    typeof reading.reading?.cardTitle === "string" &&
    Array.isArray(reading.reading.mealGuidance)
  )
}

export function DietToday() {
  const { m } = useI18n()
  const copy = m.diet
  const today = useMemo(() => {
    const date = resolveDietDate()
    return { date, solarTerm: resolveSolarTerm(date), dayStem: resolveDayStem(date) }
  }, [])
  const [birth, setBirth] = useState<BirthState>({ kind: "loading" })
  const [sceneTag, setSceneTag] = useState<DietSceneTag>("daily_anchor")
  const [note, setNote] = useState("")
  const [view, setView] = useState<ViewState>({ kind: "idle" })
  const [streakDays, setStreakDays] = useState(0)

  const sceneLabel = useMemo(
    () => ({
      daily_anchor: copy.sceneDaily,
      tea: copy.sceneTea,
      meal: copy.sceneMeal,
      rescue: copy.sceneRescue,
    }),
    [copy]
  )

  useEffect(() => {
    let cancelled = false
    async function loadBirth() {
      try {
        const response = await fetch("/api/diet/profile")
        const payload = (await response.json()) as {
          ok?: boolean
          saved?: boolean
          birthDate?: string
          birthTime?: string
          lunar?: DietBirthRecord["lunar"]
          lunarLabel?: string
          lifePath?: number
        }
        if (cancelled) return
        if (
          payload.ok &&
          payload.saved &&
          payload.birthDate &&
          payload.lunar &&
          isDietLifePathNumber(payload.lifePath)
        ) {
          const record: DietBirthRecord = {
            solarDate: payload.birthDate,
            lunar: payload.lunar,
            lunarLabel: payload.lunarLabel ?? "",
            birthTime: payload.birthTime ?? "",
            lifePath: payload.lifePath,
          }
          writeDietBirthStore(record)
          setBirth({ kind: "ready", record })
          return
        }
      } catch {
        // Fall through to the local birthday if the account profile cannot be read.
      }
      const local = readDietBirthStore()
      if (!cancelled) setBirth(local ? { kind: "ready", record: local } : { kind: "missing" })
    }
    void loadBirth()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (birth.kind !== "ready") return
    try {
      const raw = sessionStorage.getItem(READING_STORE_KEY)
      if (!raw) return
      const parsed: unknown = JSON.parse(raw)
      if (!isTodayReading(parsed, today.date)) return
      setSceneTag(parsed.sceneTag)
      setView({ kind: "ready", result: parsed })
    } catch {
      sessionStorage.removeItem(READING_STORE_KEY)
    }
  }, [birth.kind, today.date])

  useEffect(() => {
    if (view.kind !== "revealing") return
    if (prefersReducedMotion()) {
      setView({ kind: "ready", result: view.result })
      return
    }
    const timer = window.setTimeout(() => {
      setView({ kind: "ready", result: view.result })
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [view])

  function skipReveal() {
    if (view.kind !== "revealing") return
    setView({ kind: "ready", result: view.result })
  }

  async function draw() {
    if (birth.kind !== "ready") return
    setView({ kind: "loading" })
    try {
      const response = await fetch("/api/diet/readings/today", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sceneTag, note, birthDate: birth.record.solarDate }),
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

      const result: DietTodayReading = {
        date: payload.date,
        sceneTag: payload.sceneTag,
        solarTerm: payload.solarTerm,
        dayStem: payload.dayStem,
        source: payload.source,
        variantId: payload.variantId,
        reading: payload.reading,
      }
      sessionStorage.setItem(READING_STORE_KEY, JSON.stringify(result))
      setView(prefersReducedMotion() ? { kind: "ready", result } : { kind: "revealing", result })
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

      {birth.kind === "loading" ? (
        <p className="text-muted-foreground mt-8 text-center text-sm">{copy.birthLoading}</p>
      ) : null}

      {birth.kind === "missing" ? (
        <Card className="bg-card ring-primary/20 relative mt-8 overflow-hidden border-0 shadow-md ring-1">
          <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
          <CardHeader className="gap-2">
            <CardTitle className="text-lg font-medium">{copy.birthTitle}</CardTitle>
            <CardDescription className="text-sm leading-relaxed">{copy.birthBody}</CardDescription>
          </CardHeader>
          <CardContent>
            <DietBirthForm submitLabel={copy.birthSubmit} onSaved={(record) => setBirth({ kind: "ready", record })} />
          </CardContent>
        </Card>
      ) : null}

      {birth.kind === "ready" ? (
        <>
          <DietLifeCard birth={birth.record} />

          <section className="mt-10">
            <p className="text-muted-foreground text-center text-xs tracking-wide">{copy.mealDeepTitle}</p>
            {view.kind === "ready" ? (
              <DietReadingResult
                result={view.result}
                sceneLabel={sceneLabel[view.result.sceneTag]}
                copy={copy}
                streakDays={streakDays}
              />
            ) : view.kind === "revealing" ? (
              <DietRevealCard
                result={view.result}
                sceneLabel={sceneLabel[view.result.sceneTag]}
                copy={copy}
                streakDays={streakDays}
                onSkip={skipReveal}
              />
            ) : (
              <section className="mt-8">
                <Card
                  className={cn(
                    "bg-card ring-primary/20 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1",
                    dietSolarCardClass(today.solarTerm),
                    view.kind === "loading" && "animate-pulse"
                  )}
                >
                  <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
                  <DietSolarMotif />
                  <DietCheckinSeal streakDays={streakDays} />
                  <CardHeader className={`relative items-center gap-3 ${dietCheckinSealPadClass(streakDays)}`}>
                    <p className="text-muted-foreground text-xs tracking-wide">
                      {today.date} · {today.solarTerm} · {copy.dayStem}
                      {today.dayStem}
                    </p>
                    <CardTitle className="text-foreground text-2xl font-semibold">{copy.pendingTitle}</CardTitle>
                    <CardDescription className="text-foreground/85 max-w-sm text-sm leading-relaxed sm:text-base">
                      {copy.pendingLead}
                    </CardDescription>
                    <DietSolarLine term={today.solarTerm} />
                  </CardHeader>
                </Card>
              </section>
            )}

            <section className="mt-6 space-y-4">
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

              <Button
                type="button"
                className="h-11 w-full touch-manipulation rounded-full"
                disabled={view.kind === "loading" || view.kind === "revealing"}
                onClick={() => void draw()}
              >
                {view.kind === "loading" || view.kind === "revealing" ? copy.drawing : copy.draw}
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
          </section>

          <section className="mt-10">
            <p className="text-muted-foreground text-center text-xs tracking-wide">{copy.moreTitle}</p>
            <DietCheckin onStreakDays={setStreakDays} />
            <DietBuddyCreate />
            <DietProfile birth={birth.record} onBirth={(record) => setBirth({ kind: "ready", record })} />
            <DietErase />
          </section>
        </>
      ) : null}

      <p className={cn("text-muted-foreground mt-6 text-center text-xs leading-relaxed")}>{copy.disclaimer}</p>
    </main>
  )
}

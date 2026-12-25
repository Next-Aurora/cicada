"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { dietHomeHref } from "@/lib/diet/quick-path"
import { DIET_CHECKIN_ACTIONS, type DietCheckinAction, type DietWindowSlot } from "@/lib/diet/types"

type ViewState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | {
      kind: "ready"
      date: string
      windowSlot: DietWindowSlot
      existingAction: DietCheckinAction | null
    }
  | { kind: "saved"; action: DietCheckinAction }

export function DietQuickCheckin() {
  const { m } = useI18n()
  const copy = m.diet
  const searchParams = useSearchParams()
  const token = searchParams.get("token")?.trim() ?? ""
  const [view, setView] = useState<ViewState>({ kind: "loading" })
  const [saving, setSaving] = useState(false)
  const [homeHref, setHomeHref] = useState("/diet")

  const slotLabel = useMemo(
    () => ({
      lunch: copy.slotLunch,
      tea: copy.slotTea,
      evening: copy.slotEvening,
      ad_hoc: copy.slotAdHoc,
    }),
    [copy]
  )
  const actionLabel = useMemo(
    () => ({
      kept: copy.actionKept,
      overate: copy.actionOverate,
      no_bloating: copy.actionNoBloating,
      skipped: copy.actionSkipped,
    }),
    [copy]
  )

  useEffect(() => {
    setHomeHref(dietHomeHref(window.location.hostname))
  }, [])

  useEffect(() => {
    let cancelled = false
    async function preview() {
      if (!token) {
        setView({ kind: "error", message: copy.quickMissing })
        return
      }
      try {
        const response = await fetch(`/api/diet/checkin/quick?token=${encodeURIComponent(token)}`)
        const payload = (await response.json()) as {
          ok?: boolean
          date?: string
          windowSlot?: DietWindowSlot
          existingAction?: DietCheckinAction | null
          message?: string
        }
        if (cancelled) return
        if (!payload.ok || !payload.date || !payload.windowSlot) {
          setView({ kind: "error", message: payload.message || copy.quickInvalid })
          return
        }
        setView({
          kind: "ready",
          date: payload.date,
          windowSlot: payload.windowSlot,
          existingAction: payload.existingAction ?? null,
        })
      } catch {
        if (!cancelled) setView({ kind: "error", message: copy.checkinError })
      }
    }
    void preview()
    return () => {
      cancelled = true
    }
  }, [copy.checkinError, copy.quickInvalid, copy.quickMissing, token])

  async function confirm(action: DietCheckinAction) {
    setSaving(true)
    try {
      const response = await fetch("/api/diet/checkin/quick/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, action }),
      })
      const payload = (await response.json()) as { ok?: boolean; message?: string }
      if (!payload.ok) {
        setView({ kind: "error", message: payload.message || copy.checkinError })
        return
      }
      setView({ kind: "saved", action })
    } catch {
      setView({ kind: "error", message: copy.checkinError })
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8 sm:px-8">
      <header className="animate-[fade-up_0.7s_ease-out_both] text-center">
        <p className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide">
          <span aria-hidden className="bg-primary size-1.5 rounded-full" />
          {copy.quickEyebrow}
        </p>
        <h1 className="font-heading text-foreground/80 mt-6 text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
          {copy.quickHeadline}
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base">{copy.quickLead}</p>
      </header>

      <Card className="bg-card ring-primary/20 relative mt-8 overflow-hidden border-0 shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader>
          <CardTitle className="text-lg font-medium">{copy.checkinTitle}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{copy.quickHint}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {view.kind === "loading" ? <p className="text-muted-foreground text-sm">{copy.checkinLoading}</p> : null}
          {view.kind === "error" ? (
            <p className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm">{view.message}</p>
          ) : null}
          {view.kind === "ready" ? (
            <>
              <p className="text-muted-foreground text-sm">
                {view.date} · {slotLabel[view.windowSlot]}
              </p>
              {view.existingAction ? (
                <p className="text-sm">
                  {copy.checkinCurrent}
                  {actionLabel[view.existingAction]}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">{copy.checkinEmpty}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                {DIET_CHECKIN_ACTIONS.map((action) => (
                  <Button
                    key={action}
                    type="button"
                    variant={view.existingAction === action ? "default" : "outline"}
                    className="h-11 touch-manipulation rounded-full"
                    disabled={saving}
                    onClick={() => void confirm(action)}
                  >
                    {actionLabel[action]}
                  </Button>
                ))}
              </div>
            </>
          ) : null}
          {view.kind === "saved" ? (
            <p className="text-sm leading-relaxed">
              {copy.quickSaved}
              {actionLabel[view.action]}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <p className="mt-6 text-center">
        <Link href={homeHref} className="text-primary text-sm">
          {copy.backToday}
        </Link>
      </p>
      <p className="text-muted-foreground mt-6 text-center text-xs leading-relaxed">{copy.disclaimer}</p>
    </main>
  )
}

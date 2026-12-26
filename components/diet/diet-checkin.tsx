"use client"

import { useEffect, useMemo, useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  DIET_CHECKIN_ACTIONS,
  DIET_WINDOW_SLOTS,
  type DietCheckinAction,
  type DietCheckinRecord,
  type DietWindowSlot,
} from "@/lib/diet/types"

type LoadState = "loading" | "ready" | "error"

export function DietCheckin({ onStreakDays }: { onStreakDays?: (streakDays: number) => void }) {
  const { m } = useI18n()
  const copy = m.diet
  const [load, setLoad] = useState<LoadState>("loading")
  const [slot, setSlot] = useState<DietWindowSlot>("lunch")
  const [checkins, setCheckins] = useState<DietCheckinRecord[]>([])
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const [link, setLink] = useState("")
  const [copied, setCopied] = useState(false)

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

  const current = checkins.find((row) => row.windowSlot === slot)

  useEffect(() => {
    let cancelled = false
    async function loadCheckins() {
      try {
        const response = await fetch("/api/diet/checkin")
        const payload = (await response.json()) as {
          ok?: boolean
          currentSlot?: DietWindowSlot
          checkins?: DietCheckinRecord[]
          streakDays?: number
          message?: string
        }
        if (cancelled) return
        if (!payload.ok) {
          setLoad("error")
          setMessage(payload.message || copy.checkinError)
          return
        }
        if (payload.currentSlot) setSlot(payload.currentSlot)
        setCheckins(payload.checkins ?? [])
        onStreakDays?.(typeof payload.streakDays === "number" ? payload.streakDays : 0)
        setLoad("ready")
      } catch {
        if (!cancelled) {
          setLoad("error")
          setMessage(copy.checkinError)
        }
      }
    }
    void loadCheckins()
    return () => {
      cancelled = true
    }
  }, [copy.checkinError, onStreakDays])

  async function save(action: DietCheckinAction) {
    setSaving(true)
    setMessage("")
    try {
      const response = await fetch("/api/diet/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, windowSlot: slot }),
      })
      const payload = (await response.json()) as { ok?: boolean; message?: string }
      if (!payload.ok) {
        setMessage(payload.message || copy.checkinError)
        return
      }
      setCheckins((rows) => {
        const next = rows.filter((row) => row.windowSlot !== slot)
        next.push({ windowSlot: slot, action, source: "web_card" })
        return next
      })
      setMessage(copy.checkinSaved)
      try {
        const refresh = await fetch("/api/diet/checkin")
        const latest = (await refresh.json()) as { ok?: boolean; streakDays?: number }
        if (latest.ok) onStreakDays?.(typeof latest.streakDays === "number" ? latest.streakDays : 0)
      } catch {
        // Keep the saved check-in even if the streak refresh fails.
      }
    } catch {
      setMessage(copy.checkinError)
    } finally {
      setSaving(false)
    }
  }

  async function makeLink() {
    setCopied(false)
    setMessage("")
    try {
      const response = await fetch("/api/diet/checkin/quick/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ windowSlot: slot }),
      })
      const payload = (await response.json()) as { ok?: boolean; url?: string; message?: string }
      if (!payload.ok || !payload.url) {
        setMessage(payload.message || copy.checkinError)
        return
      }
      const absolute = payload.url.startsWith("http") ? payload.url : `${window.location.origin}${payload.url}`
      setLink(absolute)
    } catch {
      setMessage(copy.checkinError)
    }
  }

  async function copyLink() {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopied(false)
      setMessage(copy.copyFailed)
    }
  }

  return (
    <Card className="bg-card ring-primary/20 relative mt-8 overflow-hidden border-0 shadow-md ring-1">
      <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
      <CardHeader className="gap-2">
        <CardTitle className="text-lg font-medium">{copy.checkinTitle}</CardTitle>
        <CardDescription className="text-sm leading-relaxed">{copy.checkinLead}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {load === "loading" ? <p className="text-muted-foreground text-sm">{copy.checkinLoading}</p> : null}
        {load === "error" ? (
          <p className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm">{message}</p>
        ) : null}
        {load === "ready" ? (
          <>
            <div className="flex flex-wrap gap-2">
              {DIET_WINDOW_SLOTS.map((item) => (
                <Button
                  key={item}
                  type="button"
                  variant={slot === item ? "default" : "outline"}
                  className="h-11 touch-manipulation rounded-full px-4"
                  onClick={() => {
                    setSlot(item)
                    setLink("")
                    setCopied(false)
                    setMessage("")
                  }}
                >
                  {slotLabel[item]}
                </Button>
              ))}
            </div>
            {current ? (
              <p className="text-muted-foreground text-sm">
                {copy.checkinCurrent}
                {actionLabel[current.action]}
              </p>
            ) : (
              <p className="text-muted-foreground text-sm">{copy.checkinEmpty}</p>
            )}
            <div className="grid grid-cols-2 gap-2">
              {DIET_CHECKIN_ACTIONS.map((action) => (
                <Button
                  key={action}
                  type="button"
                  variant={current?.action === action ? "default" : "outline"}
                  className="h-11 touch-manipulation rounded-full"
                  disabled={saving}
                  onClick={() => void save(action)}
                >
                  {actionLabel[action]}
                </Button>
              ))}
            </div>
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full touch-manipulation rounded-full"
                onClick={() => void makeLink()}
              >
                {copy.makeQuickLink}
              </Button>
              {link ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input value={link} readOnly className="h-11 rounded-xl" />
                  <Button
                    type="button"
                    className="h-11 shrink-0 touch-manipulation rounded-full px-4"
                    onClick={() => void copyLink()}
                  >
                    {copied ? copy.copied : copy.copyLink}
                  </Button>
                </div>
              ) : null}
            </div>
            {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}

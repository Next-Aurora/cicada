"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type ProfileState =
  | { kind: "loading" }
  | { kind: "guest" }
  | { kind: "ready"; saved: boolean; birthDate: string; birthTime: string }
  | { kind: "error"; message: string }

export function DietProfile() {
  const { m } = useI18n()
  const copy = m.diet
  const [state, setState] = useState<ProfileState>({ kind: "loading" })
  const [birthDate, setBirthDate] = useState("")
  const [birthTime, setBirthTime] = useState("")
  const [skipped, setSkipped] = useState(false)
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const response = await fetch("/api/diet/profile")
        const payload = (await response.json()) as {
          ok?: boolean
          saved?: boolean
          loginRequired?: boolean
          birthDate?: string
          birthTime?: string
          message?: string
        }
        if (cancelled) return
        if (!payload.ok) {
          setState({ kind: "error", message: payload.message || copy.birthError })
          return
        }
        if (payload.loginRequired) {
          setState({ kind: "guest" })
          return
        }
        setBirthDate(payload.birthDate ?? "")
        setBirthTime(payload.birthTime ?? "")
        setState({
          kind: "ready",
          saved: Boolean(payload.saved),
          birthDate: payload.birthDate ?? "",
          birthTime: payload.birthTime ?? "",
        })
      } catch {
        if (!cancelled) setState({ kind: "error", message: copy.birthError })
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [copy.birthError])

  async function save() {
    setSaving(true)
    setMessage("")
    try {
      const response = await fetch("/api/diet/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ birthDate, birthTime }),
      })
      const payload = (await response.json()) as { ok?: boolean; message?: string }
      if (!payload.ok) {
        setMessage(payload.message || copy.birthError)
        return
      }
      setState({ kind: "ready", saved: true, birthDate, birthTime })
      setMessage(copy.birthSaved)
    } catch {
      setMessage(copy.birthError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <aside className="border-border/70 bg-muted/40 mt-8 rounded-2xl border px-4 py-4">
      <p className="text-sm font-medium">{copy.birthTitle}</p>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{copy.birthBody}</p>

      {state.kind === "loading" ? <p className="text-muted-foreground mt-3 text-sm">{copy.birthLoading}</p> : null}
      {state.kind === "error" ? <p className="text-destructive mt-3 text-sm">{state.message}</p> : null}

      {state.kind === "guest" ? (
        <p className="mt-3 text-sm leading-relaxed">
          {copy.birthLoginHint}{" "}
          <Link href="/login?callbackUrl=/diet" className="text-primary">
            {copy.birthLogin}
          </Link>
        </p>
      ) : null}

      {state.kind === "ready" && !skipped ? (
        <div className="mt-4 space-y-3">
          {state.saved ? <p className="text-sm">{copy.birthReady}</p> : null}
          <label className="block space-y-2">
            <span className="text-muted-foreground text-sm">{copy.birthDateLabel}</span>
            <Input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} className="h-11 rounded-xl" />
          </label>
          <label className="block space-y-2">
            <span className="text-muted-foreground text-sm">{copy.birthTimeLabel}</span>
            <Input type="time" value={birthTime} onChange={(event) => setBirthTime(event.target.value)} className="h-11 rounded-xl" />
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" className="h-11 flex-1 touch-manipulation rounded-full" disabled={saving} onClick={() => void save()}>
              {copy.birthSave}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 touch-manipulation rounded-full"
              onClick={() => setSkipped(true)}
            >
              {copy.birthSkip}
            </Button>
          </div>
          {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
        </div>
      ) : null}

      {state.kind === "ready" && skipped ? <p className="text-muted-foreground mt-3 text-sm">{copy.birthSkipped}</p> : null}
    </aside>
  )
}

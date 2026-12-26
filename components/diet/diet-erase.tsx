"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { dietLoginHref } from "@/lib/diet/quick-path"

export function DietErase() {
  const { m } = useI18n()
  const copy = m.diet
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [loginHref, setLoginHref] = useState("/login?callbackUrl=/diet")

  useEffect(() => {
    setLoginHref(dietLoginHref(window.location.hostname))
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const response = await fetch("/api/diet/profile")
        const payload = (await response.json()) as { loginRequired?: boolean }
        if (!cancelled) setLoggedIn(payload.loginRequired !== true)
      } catch {
        if (!cancelled) setLoggedIn(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  async function erase() {
    setSaving(true)
    setMessage("")
    try {
      const response = await fetch("/api/diet/privacy/erase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
      })
      const payload = (await response.json()) as { ok?: boolean; message?: string }
      if (!payload.ok) {
        setMessage(payload.message || copy.eraseError)
        return
      }
      setMessage(payload.message || copy.eraseDone)
      setConfirming(false)
      window.location.reload()
    } catch {
      setMessage(copy.eraseError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <aside className="mt-8 space-y-3">
      <h2 className="text-foreground/80 text-lg font-medium">{copy.eraseTitle}</h2>
      <p className="text-muted-foreground text-sm leading-relaxed">{copy.eraseLead}</p>
      {loggedIn === false ? (
        <p className="text-sm">
          {copy.eraseLoginHint}{" "}
          <Link href={loginHref} className="text-primary">
            {copy.birthLogin}
          </Link>
        </p>
      ) : null}
      {loggedIn ? (
        confirming ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="destructive"
              className="h-11 flex-1 touch-manipulation rounded-full"
              disabled={saving}
              onClick={() => void erase()}
            >
              {saving ? copy.eraseSaving : copy.eraseConfirm}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 touch-manipulation rounded-full"
              disabled={saving}
              onClick={() => setConfirming(false)}
            >
              {copy.eraseCancel}
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full touch-manipulation rounded-full"
            onClick={() => setConfirming(true)}
          >
            {copy.eraseStart}
          </Button>
        )
      ) : null}
      {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
    </aside>
  )
}

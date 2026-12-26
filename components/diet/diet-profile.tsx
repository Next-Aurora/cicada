"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { DietBirthForm } from "@/components/diet/diet-birth-form"
import { useI18n } from "@/components/locale-provider"
import type { DietBirthRecord } from "@/lib/diet/birth-store"
import { dietLoginHref } from "@/lib/diet/quick-path"

export function DietProfile({
  birth,
  onBirth,
}: {
  birth: DietBirthRecord | null
  onBirth: (record: DietBirthRecord) => void
}) {
  const { m } = useI18n()
  const copy = m.diet
  const [loginRequired, setLoginRequired] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loginHref, setLoginHref] = useState("/login?callbackUrl=/diet")

  useEffect(() => {
    setLoginHref(dietLoginHref(window.location.hostname))
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const response = await fetch("/api/diet/profile")
        const payload = (await response.json()) as { ok?: boolean; saved?: boolean; loginRequired?: boolean }
        if (cancelled || !payload.ok) return
        setLoginRequired(payload.loginRequired === true)
        setSaved(payload.saved === true)
      } catch {
        if (!cancelled) setLoginRequired(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [birth])

  return (
    <aside className="border-border/70 bg-muted/40 mt-8 rounded-2xl border px-4 py-4">
      <p className="text-sm font-medium">{copy.birthTitle}</p>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{copy.birthBody}</p>
      {loginRequired ? (
        <p className="mt-3 text-sm leading-relaxed">
          {copy.birthLoginHint}{" "}
          <Link href={loginHref} className="text-primary">
            {copy.birthLogin}
          </Link>
        </p>
      ) : saved ? (
        <p className="mt-3 text-sm">{copy.birthReady}</p>
      ) : null}
      <div className="mt-4">
        <DietBirthForm
          initialLunar={birth?.lunar}
          initialBirthTime={birth?.birthTime}
          submitLabel={copy.birthSave}
          onSaved={(record) => {
            setSaved(true)
            onBirth(record)
          }}
        />
      </div>
    </aside>
  )
}

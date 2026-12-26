"use client"

import { useMemo, useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { type DietBirthRecord, writeDietBirthStore } from "@/lib/diet/birth-store"
import type { DietLunarDate } from "@/lib/diet/lunar"

const selectClass =
  "border-input bg-background h-11 w-full rounded-xl border px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function DietBirthForm({
  initialLunar,
  initialBirthTime = "",
  submitLabel,
  onSaved,
}: {
  initialLunar?: DietLunarDate | null
  initialBirthTime?: string
  submitLabel: string
  onSaved: (record: DietBirthRecord) => void
}) {
  const { m } = useI18n()
  const copy = m.diet
  const currentYear = new Date().getFullYear()
  const years = useMemo(
    () => Array.from({ length: currentYear - 1919 }, (_, index) => currentYear - index),
    [currentYear]
  )
  const [year, setYear] = useState(initialLunar?.year ?? 1994)
  const [month, setMonth] = useState(initialLunar?.month ?? 1)
  const [day, setDay] = useState(initialLunar?.day ?? 1)
  const [leap, setLeap] = useState(initialLunar?.leap ?? false)
  const [birthTime, setBirthTime] = useState(initialBirthTime)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  async function submit() {
    setSaving(true)
    setMessage("")
    try {
      const response = await fetch("/api/diet/birth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lunarYear: year,
          lunarMonth: month,
          lunarDay: day,
          lunarLeap: leap,
          birthTime,
        }),
      })
      const payload = (await response.json()) as DietBirthRecord & { ok?: boolean; message?: string }
      if (!payload.ok || !payload.solarDate || !payload.lifePath) {
        setMessage(payload.message || copy.birthError)
        return
      }
      const record: DietBirthRecord = {
        solarDate: payload.solarDate,
        lunar: payload.lunar,
        lunarLabel: payload.lunarLabel,
        birthTime: payload.birthTime ?? "",
        lifePath: payload.lifePath,
      }
      writeDietBirthStore(record)
      try {
        await fetch("/api/diet/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lunarYear: record.lunar.year,
            lunarMonth: record.lunar.month,
            lunarDay: record.lunar.day,
            lunarLeap: record.lunar.leap,
            birthTime: record.birthTime,
          }),
        })
      } catch {
        // Guests keep the local birthday. Saving to the account can wait until login.
      }
      onSaved(record)
    } catch {
      setMessage(copy.birthError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <label className="space-y-2">
          <span className="text-muted-foreground text-xs">{copy.birthLunarYear}</span>
          <select className={selectClass} value={year} onChange={(event) => setYear(Number(event.target.value))}>
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-muted-foreground text-xs">{copy.birthLunarMonth}</span>
          <select className={selectClass} value={month} onChange={(event) => setMonth(Number(event.target.value))}>
            {Array.from({ length: 12 }, (_, index) => index + 1).map((item) => (
              <option key={item} value={item}>
                {item}
                {copy.buddyMonthSuffix}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-muted-foreground text-xs">{copy.birthLunarDay}</span>
          <select className={selectClass} value={day} onChange={(event) => setDay(Number(event.target.value))}>
            {Array.from({ length: 30 }, (_, index) => index + 1).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="text-muted-foreground flex items-center gap-2 text-sm">
        <input type="checkbox" checked={leap} onChange={(event) => setLeap(event.target.checked)} />
        {copy.birthLunarLeap}
      </label>
      <label className="block space-y-2">
        <span className="text-muted-foreground text-sm">{copy.birthTimeLabel}</span>
        <Input
          type="time"
          value={birthTime}
          onChange={(event) => setBirthTime(event.target.value)}
          className="h-11 rounded-xl"
        />
      </label>
      <Button
        type="button"
        className="h-11 w-full touch-manipulation rounded-full"
        disabled={saving}
        onClick={() => void submit()}
      >
        {saving ? copy.birthSaving : submitLabel}
      </Button>
      {message ? <p className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm">{message}</p> : null}
    </div>
  )
}

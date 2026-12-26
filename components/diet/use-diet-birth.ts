"use client"

import { useEffect, useState } from "react"

import { type DietBirthRecord, readDietBirthStore, writeDietBirthStore } from "@/lib/diet/birth-store"
import { isDietLifePathNumber } from "@/lib/diet/life-path"

export type DietBirthState = { kind: "loading" } | { kind: "missing" } | { kind: "ready"; record: DietBirthRecord }

export function useDietBirth() {
  const [birth, setBirth] = useState<DietBirthState>({ kind: "loading" })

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

  return [birth, setBirth] as const
}

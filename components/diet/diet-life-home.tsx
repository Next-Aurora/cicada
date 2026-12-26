"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { DietBirthForm } from "@/components/diet/diet-birth-form"
import { DietErase } from "@/components/diet/diet-erase"
import { DietLifeReportView } from "@/components/diet/diet-life-report"
import { DietProfile } from "@/components/diet/diet-profile"
import { useDietBirth } from "@/components/diet/use-diet-birth"
import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type DietLifeReport, isDietLifeReport } from "@/lib/diet/life-report"
import { dietTodayHref } from "@/lib/diet/quick-path"

type ReportState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; lifePath: number; report: DietLifeReport }

export function DietLifeHome() {
  const { locale, m } = useI18n()
  const copy = m.diet
  const [birth, setBirth] = useDietBirth()
  const [report, setReport] = useState<ReportState>({ kind: "idle" })
  const [todayHref, setTodayHref] = useState("/diet/today")

  useEffect(() => {
    setTodayHref(dietTodayHref(window.location.hostname))
  }, [])

  useEffect(() => {
    if (birth.kind !== "ready") {
      setReport({ kind: "idle" })
      return
    }
    const record = birth.record
    let cancelled = false
    async function loadReport() {
      setReport({ kind: "loading" })
      try {
        const response = await fetch("/api/diet/life", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            birthDate: record.solarDate,
            birthTime: record.birthTime,
            locale,
          }),
        })
        const payload = (await response.json()) as {
          ok?: boolean
          lifePath?: number
          report?: unknown
          message?: string
        }
        if (cancelled) return
        if (!payload.ok || typeof payload.lifePath !== "number" || !isDietLifeReport(payload.report)) {
          setReport({ kind: "error", message: payload.message || copy.lifeError })
          return
        }
        setReport({ kind: "ready", lifePath: payload.lifePath, report: payload.report })
      } catch {
        if (!cancelled) setReport({ kind: "error", message: copy.lifeError })
      }
    }
    void loadReport()
    return () => {
      cancelled = true
    }
  }, [birth, copy.lifeError, locale])

  return (
    <main className="diet-life-home mx-auto flex w-full flex-1 flex-col">
      {birth.kind === "ready" && report.kind === "ready" ? null : (
        <header className="animate-[fade-up_0.7s_ease-out_both] text-center">
          <p className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide">
            <span aria-hidden className="bg-primary size-1.5 rounded-full" />
            {copy.eyebrow}
          </p>
          <h1 className="font-heading text-foreground/80 mt-6 text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
            {copy.headline}
          </h1>
          <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base">
            {copy.lead}
          </p>
        </header>
      )}

      {birth.kind === "loading" ? (
        <p className="text-muted-foreground mt-8 text-center text-sm">{copy.birthLoading}</p>
      ) : null}

      {birth.kind === "missing" ? (
        <Card className="diet-life-gate relative mt-8 overflow-hidden border-0 shadow-none ring-0">
          <CardHeader className="gap-2 px-0">
            <CardTitle className="text-lg font-medium">{copy.birthTitle}</CardTitle>
            <CardDescription className="text-sm leading-relaxed">{copy.birthBody}</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <DietBirthForm submitLabel={copy.birthSubmit} onSaved={(record) => setBirth({ kind: "ready", record })} />
          </CardContent>
        </Card>
      ) : null}

      {birth.kind === "ready" && report.kind === "loading" ? (
        <p className="text-muted-foreground mt-8 text-center text-sm">{copy.lifeGenerating}</p>
      ) : null}

      {birth.kind === "ready" && report.kind === "error" ? (
        <p className="bg-destructive/10 text-destructive mt-8 rounded-xl px-4 py-3 text-sm">{report.message}</p>
      ) : null}

      {birth.kind === "ready" && report.kind === "ready" ? (
        <>
          <DietLifeReportView lifePath={report.lifePath} report={report.report} />
          <div className="diet-life-cta">
            <Button
              render={<Link href={todayHref} />}
              nativeButton={false}
              className="h-11 w-full touch-manipulation rounded-full"
            >
              {copy.lifeToToday}
            </Button>
          </div>
          <details className="diet-life-adjust">
            <summary>{copy.lifeAdjustBirth}</summary>
            <DietProfile birth={birth.record} onBirth={(record) => setBirth({ kind: "ready", record })} />
            <DietErase />
          </details>
        </>
      ) : null}

      <p className="text-muted-foreground mt-6 text-center text-xs leading-relaxed">{copy.disclaimer}</p>
    </main>
  )
}

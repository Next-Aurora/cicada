"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DIET_BUDDY_MOODS,
  DIET_CHECKIN_ACTIONS,
  type DietBuddyMood,
  type DietBuddyPayload,
  type DietCheckinAction,
} from "@/lib/diet/types"

type SessionView = {
  sceneTag: string
  status: string
  hostBucket: string
  payload: DietBuddyPayload | null
  hostCheckin: string | null
  buddyCheckin: string | null
  role: "host" | "buddy" | null
  canCheckin: boolean
}

export function DietBuddy() {
  const { m } = useI18n()
  const copy = m.diet
  const params = useParams<{ code: string }>()
  const code = typeof params.code === "string" ? params.code : ""
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [session, setSession] = useState<SessionView | null>(null)
  const [birthMonth, setBirthMonth] = useState(1)
  const [moodTag, setMoodTag] = useState<DietBuddyMood>("after_work")
  const [joining, setJoining] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  const sceneLabel: Record<string, string> = {
    hotpot: copy.buddySceneHotpot,
    milk_tea: copy.buddySceneMilkTea,
    bbq: copy.buddySceneBbq,
    light_meal: copy.buddySceneLightMeal,
  }
  const moodLabel = {
    after_work: copy.buddyMoodAfterWork,
    hungry: copy.buddyMoodHungry,
    social: copy.buddyMoodSocial,
    calm: copy.buddyMoodCalm,
  }
  const bucketLabel: Record<string, string> = {
    wood: copy.buddyBucketWood,
    fire: copy.buddyBucketFire,
    earth: copy.buddyBucketEarth,
    metal: copy.buddyBucketMetal,
    water: copy.buddyBucketWater,
    balance: copy.buddyBucketBalance,
  }
  const actionLabel = {
    kept: copy.actionKept,
    overate: copy.actionOverate,
    no_bloating: copy.actionNoBloating,
    skipped: copy.actionSkipped,
  }

  useEffect(() => {
    if (!code) return
    let cancelled = false
    async function load() {
      setLoading(true)
      setError("")
      try {
        const response = await fetch(`/api/diet/buddy/${encodeURIComponent(code)}`)
        const payload = (await response.json()) as SessionView & { ok?: boolean; message?: string }
        if (cancelled) return
        if (!payload.ok) {
          setError(payload.message || copy.buddyError)
          setSession(null)
          return
        }
        setSession({
          sceneTag: payload.sceneTag,
          status: payload.status,
          hostBucket: payload.hostBucket,
          payload: payload.payload,
          hostCheckin: payload.hostCheckin,
          buddyCheckin: payload.buddyCheckin,
          role: payload.role,
          canCheckin: payload.canCheckin,
        })
      } catch {
        if (!cancelled) setError(copy.buddyError)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [code, copy.buddyError])

  async function join() {
    setJoining(true)
    setMessage("")
    try {
      const response = await fetch(`/api/diet/buddy/${encodeURIComponent(code)}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ birthMonth, moodTag }),
      })
      const payload = (await response.json()) as { ok?: boolean; message?: string }
      if (!payload.ok) {
        setMessage(payload.message || copy.buddyError)
        return
      }
      window.location.reload()
    } catch {
      setMessage(copy.buddyError)
    } finally {
      setJoining(false)
    }
  }

  async function checkin(action: DietCheckinAction) {
    setSaving(true)
    setMessage("")
    try {
      const response = await fetch(`/api/diet/buddy/${encodeURIComponent(code)}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      const payload = (await response.json()) as { ok?: boolean; message?: string }
      if (!payload.ok) {
        setMessage(payload.message || copy.buddyError)
        return
      }
      setMessage(copy.buddyCheckinSaved)
      window.location.reload()
    } catch {
      setMessage(copy.buddyError)
    } finally {
      setSaving(false)
    }
  }

  const myCheckin =
    session?.role === "host" ? session.hostCheckin : session?.role === "buddy" ? session.buddyCheckin : null

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8 sm:px-8">
      <header className="animate-[fade-up_0.7s_ease-out_both] text-center">
        <p className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide">
          <span aria-hidden className="bg-primary size-1.5 rounded-full" />
          {copy.buddyEyebrow}
        </p>
        <h1 className="font-heading text-foreground/80 mt-6 text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
          {copy.buddyHeadline}
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base">
          {copy.buddyPageLead}
        </p>
      </header>

      {loading ? <p className="text-muted-foreground mt-8 text-center text-sm">{copy.buddyLoading}</p> : null}
      {error ? <p className="bg-destructive/10 text-destructive mt-8 rounded-xl px-4 py-3 text-sm">{error}</p> : null}

      {session ? (
        <div className="mt-8 space-y-4">
          {!session.payload ? (
            <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
              <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
              <CardHeader className="gap-2">
                <CardTitle className="text-lg font-medium">
                  {sceneLabel[session.sceneTag] ?? session.sceneTag}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {copy.buddyHostHint}
                  {bucketLabel[session.hostBucket] ?? copy.buddyBucketBalance}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {session.status === "open" && session.role !== "host" ? (
                  <div className="space-y-4">
                    <p className="text-muted-foreground text-sm leading-relaxed">{copy.buddyJoinLead}</p>
                    <div className="space-y-2">
                      <p className="text-muted-foreground text-sm">{copy.buddyMonthLabel}</p>
                      <div className="flex flex-wrap gap-2">
                        {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
                          <Button
                            key={month}
                            type="button"
                            variant={birthMonth === month ? "default" : "outline"}
                            className="h-11 touch-manipulation rounded-full px-3"
                            onClick={() => setBirthMonth(month)}
                          >
                            {month}
                            {copy.buddyMonthSuffix}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {DIET_BUDDY_MOODS.map((mood) => (
                        <Button
                          key={mood}
                          type="button"
                          variant={moodTag === mood ? "default" : "outline"}
                          className="h-11 touch-manipulation rounded-full px-4"
                          onClick={() => setMoodTag(mood)}
                        >
                          {moodLabel[mood]}
                        </Button>
                      ))}
                    </div>
                    <Button
                      type="button"
                      className="h-11 w-full touch-manipulation rounded-full"
                      disabled={joining}
                      onClick={() => void join()}
                    >
                      {joining ? copy.buddyJoining : copy.buddyJoin}
                    </Button>
                  </div>
                ) : null}

                {session.role === "host" ? (
                  <p className="text-muted-foreground text-sm leading-relaxed">{copy.buddyWait}</p>
                ) : null}

                {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
              </CardContent>
            </Card>
          ) : null}

          {session.payload ? (
            <article className="space-y-4">
              <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1">
                <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
                <CardHeader className="items-center gap-3">
                  <p className="text-muted-foreground text-xs tracking-wide">
                    {sceneLabel[session.sceneTag] ?? session.sceneTag} · {copy.buddyHostHint}
                    {bucketLabel[session.hostBucket] ?? copy.buddyBucketBalance}
                  </p>
                  <CardTitle className="text-foreground text-2xl font-semibold">
                    {session.payload.sessionTitle}
                  </CardTitle>
                </CardHeader>
              </Card>

              <div className="grid gap-3 sm:grid-cols-2">
                <Card className="bg-card ring-primary/20 border-0 shadow-md ring-1">
                  <CardHeader className="gap-2">
                    <p className="text-primary text-xs tracking-wide">{copy.buddyHostRole.replace(/[：:]\s*$/, "")}</p>
                    <CardTitle className="text-lg font-medium">{session.payload.roles.host.label}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {session.payload.roles.host.duty}
                    </CardDescription>
                  </CardHeader>
                </Card>
                <Card className="bg-card ring-primary/20 border-0 shadow-md ring-1">
                  <CardHeader className="gap-2">
                    <p className="text-primary text-xs tracking-wide">{copy.buddyBuddyRole.replace(/[：:]\s*$/, "")}</p>
                    <CardTitle className="text-lg font-medium">{session.payload.roles.buddy.label}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {session.payload.roles.buddy.duty}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>

              <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
                <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
                <CardHeader className="gap-2">
                  <CardTitle className="text-lg font-medium">{copy.buddyPactTitle}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">{session.payload.sharedPact}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-relaxed">{session.payload.wagerHint}</p>
                </CardContent>
              </Card>

              <Card className="bg-card ring-primary/25 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1">
                <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
                <CardHeader className="items-center gap-3">
                  <p className="text-primary text-xs tracking-wide">{copy.finaleLabel}</p>
                  <CardTitle className="text-foreground max-w-md text-xl leading-relaxed font-medium">
                    {session.payload.closingNote}
                  </CardTitle>
                </CardHeader>
              </Card>
            </article>
          ) : null}

          {session.canCheckin ? (
            <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
              <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
              <CardHeader>
                <CardTitle className="text-lg font-medium">{copy.buddyCheckinTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {myCheckin ? (
                  <p className="text-muted-foreground text-sm">
                    {copy.buddyCheckinCurrent}
                    {actionLabel[myCheckin as DietCheckinAction] ?? myCheckin}
                  </p>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  {DIET_CHECKIN_ACTIONS.map((action) => (
                    <Button
                      key={action}
                      type="button"
                      variant={myCheckin === action ? "default" : "outline"}
                      className="h-11 touch-manipulation rounded-full"
                      disabled={saving}
                      onClick={() => void checkin(action)}
                    >
                      {actionLabel[action]}
                    </Button>
                  ))}
                </div>
                {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      <p className="mt-8 text-center">
        <Link href="/diet" className="text-primary text-sm">
          {copy.backToday}
        </Link>
      </p>
      <p className="text-muted-foreground mt-6 text-center text-xs leading-relaxed">{copy.disclaimer}</p>
    </main>
  )
}

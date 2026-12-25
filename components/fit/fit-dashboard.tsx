"use client"

import Link from "next/link"
import { ArrowRight, CalendarDays, Dumbbell, Flame, Play, ShieldCheck, Timer, TrendingUp } from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { addDays, dateKey, formatDate, formatDuration, occurrencesForDate, startOfWeek, todayKey } from "@/lib/fit/date"
import { getExercise } from "@/lib/fit/exercises"
import type { SessionRecord } from "@/lib/fit/types"

export function FitDashboard() {
  const { data, hydrated } = useFitData()
  const sessions = data.sessions
  const today = todayKey()
  const weekStart = dateKey(startOfWeek(new Date(), 1))

  const weekSessions = sessions.filter((session) => dateKey(new Date(session.endedAt)) >= weekStart)
  const totalReps = sessions.reduce((sum, session) => sum + session.totalReps, 0)
  const totalHoldMs = sessions.reduce((sum, session) => sum + session.totalHoldMs, 0)
  const streak = calculateStreak(sessions)

  const todayEntries = occurrencesForDate(data.schedules, today)
  const upcoming = Array.from({ length: 7 }, (_, index) => {
    const key = dateKey(addDays(new Date(), index + 1))
    return { key, entries: occurrencesForDate(data.schedules, key) }
  }).find((item) => item.entries.length > 0)

  return (
    <div className="space-y-8">
      <section className="from-primary/12 relative overflow-hidden rounded-2xl bg-gradient-to-br via-sky-500/5 to-transparent p-5 ring-1 ring-foreground/10 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-heading text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
            今天练点什么？
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
            摄像头画面在本机处理，不会上传。深蹲和平板支撑能自动计数，其他动作用手动记录。
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
            <Button
              render={<Link href="/fit/train" />}
              nativeButton={false}
              size="lg"
              className="h-11 touch-manipulation rounded-full px-5 sm:w-auto"
            >
              <Play className="size-4" aria-hidden />
              开始训练
            </Button>
            <Button
              render={<Link href="/fit/exercises" />}
              nativeButton={false}
              size="lg"
              variant="outline"
              className="h-11 touch-manipulation rounded-full px-5 sm:w-auto"
            >
              浏览动作库
            </Button>
            <Button
              render={<Link href="/fit/follow" />}
              nativeButton={false}
              size="lg"
              variant="outline"
              className="h-11 touch-manipulation rounded-full px-5 sm:w-auto"
            >
              <Flame className="size-4" aria-hidden />
              跟练课程
            </Button>
          </div>
        </div>
        <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-sky-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 bottom-0 hidden select-none opacity-10 sm:block">
          <Dumbbell className="size-48" aria-hidden />
        </div>
      </section>

      <section aria-label="训练统计" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          icon={<CalendarDays className="size-4" aria-hidden />}
          label="本周训练"
          value={`${weekSessions.length} 次`}
          hint={`总共 ${sessions.length} 次`}
        />
        <StatCard
          icon={<Flame className="size-4" aria-hidden />}
          label="连续训练"
          value={`${streak} 天`}
          hint={streak > 0 ? "连续训练中" : "今天还没练"}
        />
        <StatCard
          icon={<TrendingUp className="size-4" aria-hidden />}
          label="累计次数"
          value={`${totalReps} 次`}
          hint="按次动作的总次数"
        />
        <StatCard
          icon={<Timer className="size-4" aria-hidden />}
          label="有效保持"
          value={totalHoldMs > 0 ? formatDuration(totalHoldMs) : "0 分钟"}
          hint="平板支撑累计时长"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="text-primary size-4" aria-hidden />
                今日安排
              </CardTitle>
              <CardDescription>{formatDate(today, { withWeekday: true })}</CardDescription>
            </div>
            <Button render={<Link href="/fit/calendar" />} nativeButton={false} size="sm" variant="ghost" className="h-9 touch-manipulation">
              日程
              <ArrowRight className="size-3.5" aria-hidden />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {!hydrated ? (
              <p className="text-muted-foreground text-sm">正在读取本地数据…</p>
            ) : todayEntries.length === 0 ? (
              <div className="border-border/70 bg-muted/30 rounded-xl border border-dashed p-4">
                <p className="text-sm font-medium">今天还没有安排</p>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                  可以直接开始一次自由训练，或到日程页给模板排个计划。
                </p>
                {upcoming ? (
                  <p className="text-muted-foreground mt-3 text-xs">
                    下一次安排：{formatDate(upcoming.key, { withWeekday: true })} · {upcoming.entries.length} 项
                  </p>
                ) : null}
                <Button
                  render={<Link href="/fit/train" />}
                  nativeButton={false}
                  size="sm"
                  className="mt-3 h-9 touch-manipulation rounded-full"
                >
                  自由训练
                </Button>
              </div>
            ) : (
              todayEntries.map((entry) => {
                const template = data.templates.find((item) => item.id === entry.templateId)
                if (!template) return null
                return (
                  <div
                    key={entry.id}
                    className="border-border/60 bg-background/60 flex items-center justify-between gap-3 rounded-xl border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{template.name}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {template.items.length} 个动作 · {entry.repeat === "weekly" ? "每周重复" : "单次安排"}
                      </p>
                    </div>
                    <Button
                      render={<Link href={`/fit/train?template=${template.id}`} />}
                      nativeButton={false}
                      size="sm"
                      className="h-9 shrink-0 touch-manipulation rounded-full"
                    >
                      <Play className="size-3.5" aria-hidden />
                      开始
                    </Button>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Dumbbell className="text-primary size-4" aria-hidden />
                我的模板
              </CardTitle>
              <CardDescription>选一个模板直接开始</CardDescription>
            </div>
            <Button render={<Link href="/fit/workouts/new" />} nativeButton={false} size="sm" variant="ghost" className="h-9 touch-manipulation">
              新建
              <ArrowRight className="size-3.5" aria-hidden />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.templates.length === 0 ? (
              <div className="border-border/70 bg-muted/30 rounded-xl border border-dashed p-4">
                <p className="text-sm font-medium">还没有训练模板</p>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                  把常练的动作存成模板，下次不用重新设组数。
                </p>
                <Button
                  render={<Link href="/fit/workouts/new" />}
                  nativeButton={false}
                  size="sm"
                  variant="outline"
                  className="mt-3 h-9 touch-manipulation rounded-full"
                >
                  创建模板
                </Button>
              </div>
            ) : (
              data.templates.slice(0, 4).map((template) => (
                <Link
                  key={template.id}
                  href={`/fit/train?template=${template.id}`}
                  className="border-border/60 hover:bg-muted/50 flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{template.name}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {template.items.map((item) => getExercise(item.exerciseId)?.name).filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Play className="text-primary size-4 shrink-0" aria-hidden />
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <section className="border-border/60 bg-muted/20 flex items-start gap-3 rounded-2xl border p-4">
        <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
          <ShieldCheck className="size-4" aria-hidden />
        </span>
        <div className="text-xs leading-relaxed">
          <p className="text-foreground font-semibold">视频不上传</p>
          <p className="text-muted-foreground mt-1">
            摄像头画面只在你的设备上处理。模板和记录保存在这个浏览器里；第一次使用需要联网加载识别模型。
          </p>
        </div>
      </section>
    </div>
  )
}

function StatCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) {
  return (
    <Card className="bg-card/90 ring-foreground/10 border-0 py-3.5 ring-1">
      <CardContent className="flex items-start gap-2.5 px-3 sm:px-4">
        <span className="bg-primary/10 text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">{label}</p>
          <p className="text-foreground mt-0.5 text-xl font-bold tracking-tight">{value}</p>
          <p className="text-muted-foreground mt-0.5 text-[11px]">{hint}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function calculateStreak(sessions: SessionRecord[]) {
  const days = new Set(sessions.map((session) => dateKey(new Date(session.endedAt))))
  let cursor = new Date()
  if (!days.has(dateKey(cursor))) cursor = addDays(cursor, -1)
  let streak = 0
  while (days.has(dateKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

"use client"

import Link from "next/link"
import { ArrowLeft, Check, Clock, Dumbbell, MessageSquare, Sparkles, Target } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateTime, formatDuration } from "@/lib/fit/date"
import { getExercise } from "@/lib/fit/exercises"
import type { SessionRecord } from "@/lib/fit/types"

export function SessionReport({ session }: { session: SessionRecord }) {
  const allFeedback = session.sets.flatMap((set) => set.feedback)
  const feedbackCounts = new Map<string, number>()
  for (const event of allFeedback) {
    feedbackCounts.set(event.code, (feedbackCounts.get(event.code) ?? 0) + 1)
  }
  const replayHref = session.programId ? `/fit/follow/${session.programId}` : "/fit/train"
  const sourceLabel =
    session.source === "ai"
      ? "自动计数"
      : session.source === "manual"
        ? "手动记录"
        : session.source === "follow"
          ? "跟练"
          : "混合"

  return (
    <div className="space-y-6">
      <Link href="/fit/history" className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" aria-hidden />
        返回记录
      </Link>

      <section className="from-primary/12 relative overflow-hidden rounded-2xl bg-gradient-to-br via-sky-500/5 to-transparent p-6 ring-1 ring-foreground/10 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">{session.title}</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {formatDateTime(session.startedAt)} · {formatDuration(session.durationMs)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-background/80 rounded-full px-3 py-1 font-medium">
              {session.sets.length} 组
            </span>
            {session.totalReps > 0 ? (
              <span className="bg-background/80 rounded-full px-3 py-1 font-medium">{session.totalReps} 次</span>
            ) : null}
            {session.totalHoldMs > 0 ? (
              <span className="bg-background/80 rounded-full px-3 py-1 font-medium">
                {formatDuration(session.totalHoldMs)} 有效保持
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Target className="size-4" aria-hidden />}
          label="动作质量"
          value={session.source === "follow" ? "不评分" : session.avgQuality !== null ? `${session.avgQuality} 分` : "无法评分"}
          hint={session.source === "follow" ? "跟练只记录完成情况" : "只统计能识别的动作"}
        />
        <StatCard icon={<Clock className="size-4" aria-hidden />} label="训练时长" value={formatDuration(session.durationMs)} hint={`${session.sets.length} 个组结果`} />
        <StatCard
          icon={<MessageSquare className="size-4" aria-hidden />}
          label="纠正反馈"
          value={`${allFeedback.length} 条`}
          hint={feedbackCounts.size ? `${feedbackCounts.size} 类提示` : "本次无提示"}
        />
      </section>

      <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Dumbbell className="text-primary size-4" aria-hidden />
            组结果
          </CardTitle>
          <CardDescription>结果只保存在这个浏览器里。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {session.sets.map((set) => {
            const exercise = getExercise(set.exerciseId)
            return (
              <div key={set.id} className="border-border/60 bg-background/60 rounded-xl border p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">
                      {exercise?.name ?? set.exerciseId} · 第 {set.setNumber} 组
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      目标 {set.target} {set.unit === "seconds" ? "秒" : "次"} · 实际 {set.actual}{" "}
                      {set.unit === "seconds" ? "秒" : "次"}
                      {session.source === "follow" ? " · 跟练" : !set.aiEnabled ? " · 手动模式" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {session.source === "follow" ? (
                      <span className="bg-muted rounded-full px-2 py-0.5">已完成 {set.actual} 秒</span>
                    ) : (
                      <>
                        <span className="bg-muted rounded-full px-2 py-0.5">
                          质量 {set.quality !== null ? `${set.quality} 分` : "无法评分"}
                        </span>
                        <span className="bg-muted rounded-full px-2 py-0.5">
                          覆盖率 {Math.round(set.coverage * 100)}%
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {set.feedback.length > 0 ? (
                  <ul className="mt-2 space-y-1">
                    {set.feedback.map((event) => (
                      <li key={event.id} className="text-amber-600 dark:text-amber-400 flex items-start gap-1.5 text-xs">
                        <MessageSquare className="mt-0.5 size-3 shrink-0" aria-hidden />
                        {event.message}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {Object.keys(set.metrics).length > 0 ? (
                  <div className="text-muted-foreground mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                    {Object.entries(set.metrics).map(([key, value]) => (
                      <span key={key}>
                        {metricLabel(key)}：{value}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="text-primary size-4" aria-hidden />
            识别环境
          </CardTitle>
          <CardDescription>记录这次训练用的识别版本，方便对照老记录。</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-xs sm:grid-cols-2">
          <InfoRow label="引擎版本" value={session.engine.engineVersion} />
          <InfoRow label="姿态模型" value={session.engine.poseModel} />
          <InfoRow label="运算方式" value={session.engine.delegate} />
          <InfoRow label="数据来源" value={sourceLabel} />
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button render={<Link href={replayHref} />} nativeButton={false} className="h-10 touch-manipulation rounded-full">
          再练一次
        </Button>
        <Button render={<Link href="/fit/history" />} nativeButton={false} variant="outline" className="rounded-full">
          查看全部记录
        </Button>
      </div>

      <div className="text-muted-foreground flex items-start gap-2 rounded-xl border border-border/60 bg-muted/20 p-3 text-[11px] leading-relaxed">
        <Check className="text-primary mt-0.5 size-3.5 shrink-0" aria-hidden />
        提示只用于动作参考，不能代替医疗建议。分数只在识别数据足够时显示。
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) {
  return (
    <Card className="bg-card/90 ring-foreground/10 border-0 py-4 ring-1">
      <CardContent className="flex items-start gap-3 px-4">
        <span className="bg-primary/10 text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">{icon}</span>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">{label}</p>
          <p className="text-foreground mt-0.5 text-lg font-bold tracking-tight">{value}</p>
          <p className="text-muted-foreground mt-0.5 text-[11px]">{hint}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-2.5 py-1.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground truncate font-medium">{value}</span>
    </div>
  )
}

function metricLabel(key: string) {
  const labels: Record<string, string> = {
    kneeAngle: "膝角",
    minKneeAngle: "最小膝角",
    torsoLean: "躯干前倾",
    kneeSymmetry: "左右膝差",
    depthScore: "幅度得分",
    torsoScore: "躯干得分",
    symmetryScore: "对称得分",
    alignmentAngle: "对齐角",
    hipOffset: "髋偏移",
    averageAlignment: "平均对齐",
    minAlignment: "最小对齐",
  }
  return labels[key] ?? key
}

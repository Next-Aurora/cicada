"use client"

import Link from "next/link"
import { Activity, ChevronRight, Dumbbell, History, Timer, Trash2 } from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateTime, formatDuration } from "@/lib/fit/date"

export default function HistoryPage() {
  const { data, hydrated, deleteSession } = useFitData()
  const sessions = data.sessions

  return (
    <div className="space-y-6">
      <header>
        <p className="text-primary text-xs font-semibold tracking-wide">TRAINING HISTORY</p>
        <h1 className="font-heading text-foreground mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">训练记录</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          每次训练结束会保存组结果、质量分与反馈事件。报告页可查看每个动作的完成情况和 AI 评估快照。
        </p>
      </header>

      {!hydrated ? (
        <p className="text-muted-foreground text-sm">正在读取本地记录…</p>
      ) : sessions.length === 0 ? (
        <Card className="bg-card/80 ring-foreground/10 border-0 ring-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="text-primary size-4" aria-hidden />
              还没有训练记录
            </CardTitle>
            <CardDescription>完成一次训练后，结果会自动保存在本浏览器。</CardDescription>
          </CardHeader>
          <CardContent>
            <Button render={<Link href="/fit/train" />} nativeButton={false} className="rounded-full">
              开始训练
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => (
            <li key={session.id}>
              <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
                <CardContent className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <Link href={`/fit/history/${session.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                      <Activity className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="group-hover:text-primary truncate text-sm font-semibold">{session.title}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">{formatDateTime(session.startedAt)}</p>
                      <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                        <span className="inline-flex items-center gap-1">
                          <Timer className="size-3" aria-hidden />
                          {formatDuration(session.durationMs)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Dumbbell className="size-3" aria-hidden />
                          {session.sets.length} 组
                        </span>
                        {session.totalReps > 0 ? <span>{session.totalReps} 次</span> : null}
                        {session.totalHoldMs > 0 ? <span>{formatDuration(session.totalHoldMs)} 保持</span> : null}
                        {session.avgQuality !== null ? <span>质量 {session.avgQuality} 分</span> : null}
                      </div>
                    </div>
                    <ChevronRight className="text-muted-foreground ml-auto size-4 shrink-0" aria-hidden />
                  </Link>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive h-9 w-9 touch-manipulation self-end sm:self-center"
                    aria-label="删除记录"
                    onClick={() => {
                      if (window.confirm("删除这条训练记录？")) deleteSession(session.id)
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

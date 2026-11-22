"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Repeat, Trash2 } from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  dateKey,
  formatDate,
  isToday,
  monthGrid,
  occurrencesForDate,
  parseDateKey,
  todayKey,
  WEEKDAY_LABELS,
  weekdayOf,
} from "@/lib/fit/date"
import { cn } from "@/lib/utils"

export function ScheduleCalendar() {
  const { data, hydrated, addSchedule, deleteSchedule } = useFitData()
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selected, setSelected] = useState(todayKey)
  const [templateId, setTemplateId] = useState("")
  const [repeat, setRepeat] = useState<"none" | "weekly">("none")
  const [weekdays, setWeekdays] = useState<number[]>([weekdayOf(todayKey())])
  const [endDate, setEndDate] = useState("")

  const grid = useMemo(() => monthGrid(month), [month])
  const selectedEntries = occurrencesForDate(data.schedules, selected)
  const monthLabel = `${month.getFullYear()} 年 ${month.getMonth() + 1} 月`
  const activeTemplateId = templateId || data.templates[0]?.id || ""

  const add = () => {
    if (!activeTemplateId) return
    addSchedule({
      templateId: activeTemplateId,
      startDate: selected,
      repeat,
      weekdays: repeat === "weekly" ? (weekdays.length > 0 ? weekdays : [weekdayOf(selected)]) : [],
      endDate: repeat === "weekly" && endDate ? endDate : undefined,
    })
    setEndDate("")
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-primary text-xs font-semibold tracking-wide">TRAINING CALENDAR</p>
        <h1 className="font-heading text-foreground mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">训练日程</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          为模板安排单次或每周重复训练。日程保存在当前浏览器；重复规则按本地日期生成。
        </p>
      </header>

      {data.templates.length === 0 ? (
        <Card className="bg-card/80 ring-foreground/10 border-0 ring-1">
          <CardHeader>
            <CardTitle className="text-base">先创建一个模板</CardTitle>
            <CardDescription>日程需要关联训练模板。创建后即可安排每周计划。</CardDescription>
          </CardHeader>
          <CardContent>
            <Button render={<Link href="/fit/workouts/new" />} nativeButton={false} className="rounded-full">
              新建模板
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarDays className="text-primary size-4" aria-hidden />
                  {monthLabel}
                </CardTitle>
                <CardDescription>点击日期查看或安排训练</CardDescription>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" className="touch-manipulation" aria-label="上个月" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                  <ChevronLeft className="size-4" aria-hidden />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-9 touch-manipulation"
                  onClick={() => {
                    const now = new Date()
                    setMonth(new Date(now.getFullYear(), now.getMonth(), 1))
                    setSelected(todayKey())
                  }}
                >
                  今天
                </Button>
                <Button size="icon" variant="ghost" className="touch-manipulation" aria-label="下个月" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                  <ChevronRight className="size-4" aria-hidden />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 text-center">
                {["一", "二", "三", "四", "五", "六", "日"].map((label) => (
                  <div key={label} className="text-muted-foreground pb-1 text-[11px] font-medium">
                    {label}
                  </div>
                ))}
                {grid.map((date) => {
                  const key = dateKey(date)
                  const inMonth = date.getMonth() === month.getMonth()
                  const entries = occurrencesForDate(data.schedules, key)
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelected(key)}
                      className={cn(
                        "relative flex min-h-12 touch-manipulation flex-col items-start gap-0.5 rounded-lg border p-1 text-left transition-colors sm:min-h-14",
                        inMonth ? "border-border/50 bg-background/50" : "border-transparent bg-muted/20 opacity-50",
                        selected === key && "border-primary ring-primary/30 ring-2",
                        isToday(key) && selected !== key && "border-primary/40"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-5 items-center justify-center rounded-full text-[11px] font-medium",
                          isToday(key) ? "bg-primary text-primary-foreground" : "text-foreground"
                        )}
                      >
                        {date.getDate()}
                      </span>
                      {entries.length > 0 ? (
                        <>
                          <span className="bg-primary size-1.5 rounded-full sm:hidden" aria-label={`${entries.length} 项训练`} />
                          <span className="bg-primary/10 text-primary hidden w-full truncate rounded px-1 text-[10px] leading-4 sm:block">
                            {entries.length} 项训练
                          </span>
                        </>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
              <CardHeader>
                <CardTitle className="text-base">{formatDate(selected, { withWeekday: true })}</CardTitle>
                <CardDescription>
                  {!hydrated ? "正在读取本地日程…" : selectedEntries.length ? `${selectedEntries.length} 项安排` : "暂无安排"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedEntries.map((entry) => {
                  const template = data.templates.find((item) => item.id === entry.templateId)
                  return (
                    <div key={entry.id} className="border-border/60 bg-background/60 rounded-xl border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{template?.name ?? "模板已删除"}</p>
                          <p className="text-muted-foreground mt-0.5 text-[11px]">
                            {entry.repeat === "weekly" ? "每周重复" : "单次安排"}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          {template ? (
                            <Button
                              render={<Link href={`/fit/train?template=${template.id}`} />}
                              nativeButton={false}
                              size="xs"
                              className="rounded-full"
                            >
                              开始
                            </Button>
                          ) : null}
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive h-9 w-9 touch-manipulation"
                            aria-label="删除日程"
                            onClick={() => deleteSchedule(entry.id)}
                          >
                            <Trash2 className="size-3" aria-hidden />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Plus className="text-primary size-4" aria-hidden />
                  安排训练
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="schedule-template">模板</Label>
                  <select
                    id="schedule-template"
                    value={activeTemplateId}
                    onChange={(event) => setTemplateId(event.target.value)}
                    className="border-input bg-background h-10 w-full rounded-lg border px-2 text-base sm:h-8 sm:text-sm"
                  >
                    {data.templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRepeat("none")}
                    className={cn(
                      "flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium",
                      repeat === "none" ? "border-primary/30 bg-primary/10 text-primary" : "border-border/60 text-muted-foreground"
                    )}
                  >
                    单次
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRepeat("weekly")
                      setWeekdays((prev) => (prev.length ? prev : [weekdayOf(selected)]))
                    }}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium",
                      repeat === "weekly" ? "border-primary/30 bg-primary/10 text-primary" : "border-border/60 text-muted-foreground"
                    )}
                  >
                    <Repeat className="size-3" aria-hidden />
                    每周
                  </button>
                </div>

                {repeat === "weekly" ? (
                  <>
                    <div>
                      <span className="text-muted-foreground text-xs">重复星期</span>
                      <div className="mt-1.5 flex gap-1">
                        {WEEKDAY_LABELS.map((label, index) => {
                          const active = weekdays.includes(index)
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() =>
                                setWeekdays((prev) =>
                                  prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
                                )
                              }
                              className={cn(
                                "size-9 touch-manipulation rounded-full text-xs font-medium",
                                active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                              )}
                            >
                              {label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="schedule-end">结束日期（可选）</Label>
                      <Input
                        id="schedule-end"
                        type="date"
                        value={endDate}
                        min={selected}
                        onChange={(event) => setEndDate(event.target.value)}
                        className="h-10 sm:h-8"
                      />
                    </div>
                  </>
                ) : null}

                <Button onClick={add} className="h-10 w-full touch-manipulation rounded-full">
                  <Plus className="size-4" aria-hidden />
                  添加到 {formatDate(selected, { short: true })}
                </Button>
              </CardContent>
            </Card>

            {data.schedules.length > 0 ? (
              <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
                <CardHeader>
                  <CardTitle className="text-sm">全部日程</CardTitle>
                  <CardDescription>{data.schedules.length} 条规则</CardDescription>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {data.schedules.map((entry) => {
                    const template = data.templates.find((item) => item.id === entry.templateId)
                    return (
                      <div key={entry.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate">
                          {template?.name ?? "模板已删除"} · {formatDate(entry.startDate, { short: true })}
                          {entry.repeat === "weekly" ? " 起每周" : ""}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setMonth(parseDateKey(entry.startDate))
                            setSelected(entry.startDate)
                          }}
                          className="text-primary shrink-0 hover:underline"
                        >
                          查看
                        </button>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

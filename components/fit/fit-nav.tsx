"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Dumbbell, History, LayoutDashboard, Library, Play, Settings } from "lucide-react"

import { cn } from "@/lib/utils"
import { useFitFocus } from "@/components/fit/fit-focus"

const LINKS = [
  { href: "/fit", label: "总览", shortLabel: "总览", icon: LayoutDashboard },
  { href: "/fit/train", label: "开始训练", shortLabel: "训练", icon: Play },
  { href: "/fit/exercises", label: "动作库", shortLabel: "动作库", icon: Library },
  { href: "/fit/workouts", label: "模板", shortLabel: "模板", icon: Dumbbell },
  { href: "/fit/calendar", label: "日程", shortLabel: "日程", icon: CalendarDays },
  { href: "/fit/history", label: "记录", shortLabel: "记录", icon: History },
  { href: "/fit/settings", label: "设置", shortLabel: "设置", icon: Settings },
]

export function FitNav({ variant = "sidebar" }: { variant?: "sidebar" | "mobile" }) {
  const pathname = usePathname()
  const { focus } = useFitFocus()
  const isActive = (href: string) => (href === "/fit" ? pathname === "/fit" : pathname.startsWith(href))

  if (variant === "mobile") {
    // 训练进行中隐藏模块 tab bar，避免与训练控制条叠压。
    if (focus) return null
    return (
      <nav
        aria-label="健身模块导航"
        className="border-border/60 bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-7">
          {LINKS.map((link) => {
            const active = isActive(link.href)
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 touch-manipulation flex-col items-center justify-center gap-0.5 px-0.5 pt-1.5 pb-1 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full transition-colors",
                    active ? "bg-primary/12" : "bg-transparent"
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden />
                </span>
                {link.shortLabel}
              </Link>
            )
          })}
        </div>
      </nav>
    )
  }

  return (
    <nav aria-label="健身模块导航" className="space-y-1">
      {LINKS.map((link) => {
        const active = isActive(link.href)
        const Icon = link.icon
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-9 touch-manipulation items-center gap-2 rounded-lg px-2.5 text-sm transition-colors",
              active
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}

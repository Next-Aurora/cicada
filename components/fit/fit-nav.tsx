"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Dumbbell, History, LayoutDashboard, Library, Play, Settings } from "lucide-react"

import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/fit", label: "总览", icon: LayoutDashboard },
  { href: "/fit/train", label: "开始训练", icon: Play },
  { href: "/fit/exercises", label: "动作库", icon: Library },
  { href: "/fit/workouts", label: "模板", icon: Dumbbell },
  { href: "/fit/calendar", label: "日程", icon: CalendarDays },
  { href: "/fit/history", label: "记录", icon: History },
  { href: "/fit/settings", label: "设置", icon: Settings },
]

export function FitNav() {
  const pathname = usePathname()
  const activeRef = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }, [pathname])

  return (
    <nav aria-label="健身模块导航" className="border-border/60 bg-background/70 sticky top-[57px] z-30 border-b backdrop-blur-md">
      <div className="relative">
        <div className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 sm:px-8 lg:px-10">
          {LINKS.map((link) => {
            const active = link.href === "/fit" ? pathname === "/fit" : pathname.startsWith(link.href)
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                ref={active ? activeRef : undefined}
                href={link.href}
                className={cn(
                  "flex min-h-10 shrink-0 touch-manipulation items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4" aria-hidden />
                {link.label}
              </Link>
            )
          })}
        </div>
        <div
          aria-hidden
          className="from-background pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l to-transparent sm:hidden"
        />
      </div>
    </nav>
  )
}

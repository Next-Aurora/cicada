"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Dumbbell, History, LayoutDashboard, Library, Play, Settings } from "lucide-react"

import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/fit", label: "总览", icon: LayoutDashboard },
  { href: "/fit/exercises", label: "动作库", icon: Library },
  { href: "/fit/workouts", label: "模板", icon: Dumbbell },
  { href: "/fit/calendar", label: "日程", icon: CalendarDays },
  { href: "/fit/train", label: "开始训练", icon: Play },
  { href: "/fit/history", label: "记录", icon: History },
  { href: "/fit/settings", label: "设置", icon: Settings },
]

export function FitNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="健身模块导航" className="border-border/60 bg-background/70 sticky top-[57px] z-30 border-b backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 sm:px-8 lg:px-10">
        {LINKS.map((link) => {
          const active = link.href === "/fit" ? pathname === "/fit" : pathname.startsWith(link.href)
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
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
    </nav>
  )
}

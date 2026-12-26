"use client"

import Image from "next/image"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { IdleSessionGuard } from "@/components/idle-session-guard"
import { useI18n } from "@/components/locale-provider"
import { LocaleSwitch } from "@/components/locale-switch"
import { PageAtmosphere } from "@/components/page-atmosphere"
import { SiteHeader } from "@/components/site-header"
import { isDietLifePath, isDietSkinPath } from "@/lib/diet/skin"
import { dietSolarSeason } from "@/lib/diet/solar-skin"
import { resolveDietDate, resolveSolarTerm } from "@/lib/diet/time"
import { cn } from "@/lib/utils"

type SiteChromeProps = {
  children: React.ReactNode
  idleTimeoutMs: number
}

export function SiteChrome({ children, idleTimeoutMs }: SiteChromeProps) {
  const pathname = usePathname()
  const { m } = useI18n()
  const hideSiteHeader = pathname.startsWith("/g/")
  const isFit = pathname === "/fit" || pathname.startsWith("/fit/")

  useEffect(() => {
    const hostname = window.location.hostname
    if (isDietSkinPath(pathname, hostname)) {
      document.documentElement.dataset.dietSkin = "true"
      document.documentElement.dataset.dietSeason = dietSolarSeason(resolveSolarTerm(resolveDietDate()))
      if (isDietLifePath(pathname, hostname)) {
        document.documentElement.dataset.dietLife = "true"
      } else {
        delete document.documentElement.dataset.dietLife
      }
      return
    }
    delete document.documentElement.dataset.dietSkin
    delete document.documentElement.dataset.dietSeason
    delete document.documentElement.dataset.dietLife
  }, [pathname])

  return (
    <div className={cn("flex min-h-dvh flex-col", isFit && "pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0")}>
      <PageAtmosphere />
      <IdleSessionGuard timeoutMs={idleTimeoutMs} />
      {hideSiteHeader ? null : (
        <div className="site-header">
          <SiteHeader />
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      <footer className="site-footer shrink-0 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-10">
        <div className="border-border/60 mx-auto max-w-6xl border-t pt-6">
          <div className="relative">
            <div className="flex flex-col items-center gap-1.5 text-center sm:px-36">
              <p className="text-muted-foreground text-xs leading-relaxed">
                © {new Date().getFullYear()} 凌风蝉 <span className="uppercase">cicadar</span> {m.footer.rights}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Image src="/assets/beian.png" alt="备案" width={16} height={16} />
                <a
                  href="https://beian.mps.gov.cn/#/query/webSearch?code=51013202000192"
                  rel="noreferrer"
                  target="_blank"
                  className="text-muted-foreground/80 hover:text-foreground text-xs underline-offset-4 transition-colors hover:underline"
                >
                  川公网安备51013202000192号
                </a>

                <a
                  href="https://beian.miit.gov.cn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground/80 hover:text-foreground text-xs underline-offset-4 transition-colors hover:underline"
                >
                  蜀ICP备2024112200号-2
                </a>
              </div>
            </div>
            <div className="mt-3 flex justify-end sm:absolute sm:inset-y-0 sm:right-0 sm:mt-0 sm:items-center">
              <LocaleSwitch />
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

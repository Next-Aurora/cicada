import { Info } from "lucide-react"
import type { Metadata } from "next"

import { FitDataProvider } from "@/components/fit/fit-data-provider"
import { FitFocusProvider } from "@/components/fit/fit-focus"
import { FitNav } from "@/components/fit/fit-nav"

export const metadata: Metadata = {
  title: "健身训练",
  description: "深蹲与平板支撑自动计数、训练模板与日程，数据保存在本地。",
}

export default function FitLayout({ children }: { children: React.ReactNode }) {
  return (
    <FitDataProvider>
      <FitFocusProvider>
        <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 pt-6 pb-24 sm:px-8 sm:py-10 lg:gap-8 lg:px-10 lg:pb-10">
          <aside className="hidden w-44 shrink-0 lg:block">
            <div className="sticky top-24">
              <div className="mb-3 flex items-center justify-between gap-2 px-2.5">
                <p className="text-primary text-[10px] font-semibold tracking-[0.18em]">FITNESS</p>
                <span className="group relative flex items-center">
                  <button
                    type="button"
                    aria-label="本地数据说明"
                    className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex size-5 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Info className="size-3.5" aria-hidden />
                  </button>
                  <span
                    role="tooltip"
                    className="border-border/60 bg-popover text-muted-foreground pointer-events-none absolute top-1/2 left-full z-50 ml-2 w-52 -translate-y-1/2 rounded-xl border px-3 py-2 text-[11px] leading-relaxed opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    <span className="text-foreground block font-medium">本地数据</span>
                    视频不上传，模板与记录保存在本浏览器。
                  </span>
                </span>
              </div>
              <FitNav />
            </div>
          </aside>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
        <FitNav variant="mobile" />
      </FitFocusProvider>
    </FitDataProvider>
  )
}

import type { Metadata } from "next"

import { FitDataProvider } from "@/components/fit/fit-data-provider"
import { FitNav } from "@/components/fit/fit-nav"

export const metadata: Metadata = {
  title: "健身训练",
  description: "本地 AI 姿态识别的健身训练模块：深蹲计数、平板支撑计时、训练模板与日程。",
}

export default function FitLayout({ children }: { children: React.ReactNode }) {
  return (
    <FitDataProvider>
      <div className="flex min-h-0 flex-1 flex-col">
        <FitNav />
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-10 sm:px-8 sm:py-10 lg:px-10">{children}</div>
      </div>
    </FitDataProvider>
  )
}

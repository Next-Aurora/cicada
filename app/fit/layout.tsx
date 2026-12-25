import type { Metadata } from "next"

import { FitDataProvider } from "@/components/fit/fit-data-provider"
import { FitFocusProvider } from "@/components/fit/fit-focus"
import { FitShell } from "@/components/fit/fit-shell"

export const metadata: Metadata = {
  title: "健身训练",
  description: "深蹲与平板支撑自动计数、训练模板与日程，数据保存在本地。",
}

export default function FitLayout({ children }: { children: React.ReactNode }) {
  return (
    <FitDataProvider>
      <FitFocusProvider>
        <FitShell>{children}</FitShell>
      </FitFocusProvider>
    </FitDataProvider>
  )
}

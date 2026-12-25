import { Suspense } from "react"

import { DietQuickCheckin } from "@/components/diet/diet-quick-checkin"

export default function DietQuickCheckinPage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground px-6 py-8 text-center text-sm">…</div>}>
      <DietQuickCheckin />
    </Suspense>
  )
}

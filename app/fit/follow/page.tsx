import Link from "next/link"
import { ArrowLeft, Flag } from "lucide-react"

import { FollowLauncher } from "@/components/fit/follow-launcher"

export default function FollowPage() {
  return (
    <div className="space-y-6">
      <Link href="/fit/train" className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" aria-hidden />
        返回训练
      </Link>

      <header>
        <h1 className="font-heading text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">跟练课程</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          按时间自动切换，休息结束直接进下一个动作。不需要摄像头，随时可以暂停或跳过。
        </p>
      </header>

      <FollowLauncher />

      <div className="border-border/60 bg-muted/20 flex items-start gap-3 rounded-2xl border p-4 text-xs">
        <Flag className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
        <p className="text-muted-foreground leading-relaxed">
          当前是第一版跟练：按时间推进并记录完成情况，还没有摄像头动作判定。摄像头跟练会作为下一阶段接入。
        </p>
      </div>
    </div>
  )
}

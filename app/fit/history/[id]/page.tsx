"use client"

import { useParams } from "next/navigation"
import Link from "next/link"

import { useFitData } from "@/components/fit/fit-data-provider"
import { SessionReport } from "@/components/fit/session-report"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HistoryDetailPage() {
  const params = useParams<{ id: string }>()
  const id = typeof params.id === "string" ? params.id : params.id?.[0]
  const { data, hydrated } = useFitData()
  const session = data.sessions.find((item) => item.id === id)

  if (!hydrated) return <p className="text-muted-foreground text-sm">正在读取训练记录…</p>

  if (!session) {
    return (
      <Card className="bg-card/80 ring-foreground/10 border-0 ring-1">
        <CardHeader>
          <CardTitle className="text-base">记录不存在</CardTitle>
          <CardDescription>它可能已被删除，或只存在于另一个浏览器。</CardDescription>
        </CardHeader>
        <div className="px-4 pb-4">
          <Button render={<Link href="/fit/history" />} nativeButton={false} variant="outline" className="rounded-full">
            返回记录
          </Button>
        </div>
      </Card>
    )
  }

  return <SessionReport session={session} />
}

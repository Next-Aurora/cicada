import { NextResponse } from "next/server"

import { resolveDietCheckinMemory } from "@/lib/diet/checkin-memory"
import { dietFlags } from "@/lib/diet/flags"
import { resolveDietElementBucket } from "@/lib/diet/profile"
import { serveTodayReading } from "@/lib/diet/serve"
import { isDietSceneTag } from "@/lib/diet/time"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json(
      { ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。", retryable: true },
      { status: 503 }
    )
  }

  const body = (await request.json().catch(() => ({}))) as { sceneTag?: unknown; note?: unknown }
  const sceneTag = isDietSceneTag(body.sceneTag) ? body.sceneTag : "daily_anchor"
  const note = typeof body.note === "string" ? body.note.slice(0, 200) : ""
  const [elementBucket, checkinMemory] = await Promise.all([resolveDietElementBucket(), resolveDietCheckinMemory()])
  const served = await serveTodayReading({ sceneTag, note, elementBucket, checkinMemory })

  if (!served.ok) {
    return NextResponse.json(
      { ok: false, code: served.code, message: served.message, retryable: false },
      { status: 200 }
    )
  }

  return NextResponse.json({ ok: true, ...served.result })
}

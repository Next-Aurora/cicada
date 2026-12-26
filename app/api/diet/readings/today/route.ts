import { NextResponse } from "next/server"

import { resolveDietActor } from "@/lib/diet/auth-bridge"
import { resolveDietCheckinMemory } from "@/lib/diet/checkin-memory"
import { isBirthDate } from "@/lib/diet/elements"
import { dietFlags, isDietLlmConfigured } from "@/lib/diet/flags"
import { isDietLlmRewriteAllowed, recordTodayServeEvent } from "@/lib/diet/observe"
import { resolveDietElementBucket, resolveDietSavedBirthDate } from "@/lib/diet/profile"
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

  const body = (await request.json().catch(() => ({}))) as { sceneTag?: unknown; note?: unknown; birthDate?: unknown }
  const sceneTag = isDietSceneTag(body.sceneTag) ? body.sceneTag : "daily_anchor"
  const note = typeof body.note === "string" ? body.note.slice(0, 200) : ""
  const savedBirthDate = await resolveDietSavedBirthDate()
  const birthDate = savedBirthDate ?? (isBirthDate(body.birthDate) ? body.birthDate : null)
  if (!birthDate) {
    return NextResponse.json({ ok: false, message: "请先填写农历生日。" }, { status: 400 })
  }
  const started = Date.now()
  const [elementBucket, checkinMemory, llmAttempted] = await Promise.all([
    resolveDietElementBucket(birthDate),
    resolveDietCheckinMemory(),
    isDietLlmConfigured() ? isDietLlmRewriteAllowed() : Promise.resolve(false),
  ])
  const served = await serveTodayReading({ sceneTag, note, elementBucket, checkinMemory })

  if (!served.ok) {
    return NextResponse.json(
      { ok: false, code: served.code, message: served.message, retryable: false },
      { status: 200 }
    )
  }

  try {
    const actor = await resolveDietActor()
    await recordTodayServeEvent({
      userToken: actor.userToken,
      sceneTag,
      source: served.result.source,
      elapsedMs: Date.now() - started,
      llmAttempted,
    })
  } catch {
    // 出签结果已经生成。
  }

  return NextResponse.json({ ok: true, ...served.result })
}

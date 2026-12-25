import { NextResponse } from "next/server"

import { canSignActionToken, signActionToken } from "@/lib/diet/action-token"
import { resolveDietActor } from "@/lib/diet/auth-bridge"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { dietQuickCheckinUrl } from "@/lib/diet/quick-path"
import { isDietWindowSlot, resolveDietDate, resolveWindowSlot } from "@/lib/diet/time"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。" }, { status: 503 })
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!canSignActionToken()) {
    return NextResponse.json({ ok: false, message: "快捷打卡未配置。" }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as { windowSlot?: unknown }
  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "打卡身份未配置。" }, { status: 503 })
  }
  const date = resolveDietDate(new Date(), actor.timeZone)
  const windowSlot = isDietWindowSlot(body.windowSlot) ? body.windowSlot : resolveWindowSlot(new Date(), actor.timeZone)
  const token = signActionToken({ userToken: actor.userToken, date, slot: windowSlot })
  if (!token) {
    return dietJson({ ok: false, message: "快捷打卡未配置。" }, actor, { status: 503 })
  }

  return dietJson(
    {
      ok: true,
      date,
      windowSlot,
      url: dietQuickCheckinUrl(token, request.headers.get("host")),
    },
    actor
  )
}

import { NextResponse } from "next/server"

import { isDietStoreConfigured, listDietCheckins, upsertDietCheckin } from "@/lib/diet/api"
import { resolveDietActor } from "@/lib/diet/auth-bridge"
import { resolveDietCheckinStreakDays } from "@/lib/diet/checkin-memory"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { isDietCheckinAction, isDietWindowSlot, resolveDietDate, resolveWindowSlot } from "@/lib/diet/time"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json(
      { ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。" },
      { status: 503 }
    )
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, code: "STORE_UNCONFIGURED", message: "打卡服务未配置。" }, { status: 503 })
  }

  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "打卡身份未配置。" }, { status: 503 })
  }
  const date = resolveDietDate(new Date(), actor.timeZone)
  try {
    const checkins = await listDietCheckins(actor.userToken, date)
    const streakDays = await resolveDietCheckinStreakDays()
    return dietJson(
      { ok: true, date, currentSlot: resolveWindowSlot(new Date(), actor.timeZone), checkins, streakDays },
      actor
    )
  } catch (error) {
    return dietJson({ ok: false, message: error instanceof Error ? error.message : "读取打卡失败。" }, actor, {
      status: 503,
    })
  }
}

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json(
      { ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。" },
      { status: 503 }
    )
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, code: "STORE_UNCONFIGURED", message: "打卡服务未配置。" }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as { action?: unknown; windowSlot?: unknown }
  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "打卡身份未配置。" }, { status: 503 })
  }
  const date = resolveDietDate(new Date(), actor.timeZone)
  const windowSlot = isDietWindowSlot(body.windowSlot) ? body.windowSlot : resolveWindowSlot(new Date(), actor.timeZone)
  if (!isDietCheckinAction(body.action)) {
    return dietJson({ ok: false, message: "请选择打卡结果。" }, actor, { status: 400 })
  }

  try {
    const saved = await upsertDietCheckin({
      userToken: actor.userToken,
      checkinDate: date,
      windowSlot,
      action: body.action,
      source: "web_card",
      userTz: actor.timeZone,
    })
    return dietJson({ ok: true, ...saved }, actor)
  } catch (error) {
    return dietJson({ ok: false, message: error instanceof Error ? error.message : "打卡失败。" }, actor, {
      status: 503,
    })
  }
}

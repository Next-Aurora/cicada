import { NextResponse } from "next/server"

import { verifyActionToken } from "@/lib/diet/action-token"
import { isDietStoreConfigured, upsertDietCheckin } from "@/lib/diet/api"
import { dietFlags } from "@/lib/diet/flags"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { isDietCheckinAction } from "@/lib/diet/time"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。" }, { status: 503 })
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, code: "STORE_UNCONFIGURED", message: "打卡服务未配置。" }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as { token?: unknown; action?: unknown }
  const token = typeof body.token === "string" ? body.token : ""
  const verified = verifyActionToken(token)
  if (!verified.ok) {
    const status = verified.reason === "expired" ? 410 : 400
    return NextResponse.json(
      { ok: false, code: verified.reason, message: verified.reason === "expired" ? "这条打卡链接已过期。" : "打卡链接无效。" },
      { status }
    )
  }
  if (!isDietCheckinAction(body.action)) {
    return NextResponse.json({ ok: false, message: "请选择打卡结果。" }, { status: 400 })
  }

  try {
    const saved = await upsertDietCheckin({
      userToken: verified.payload.userToken,
      checkinDate: verified.payload.date,
      windowSlot: verified.payload.slot,
      action: body.action,
      source: "quick_link",
      userTz: "Asia/Hong_Kong",
    })
    return NextResponse.json({ ok: true, ...saved })
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "打卡失败。" },
      { status: 503 }
    )
  }
}

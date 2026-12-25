import { NextResponse } from "next/server"

import { verifyActionToken } from "@/lib/diet/action-token"
import { isDietStoreConfigured, listDietCheckins } from "@/lib/diet/api"
import { dietFlags } from "@/lib/diet/flags"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。" }, { status: 503 })
  }

  const token = new URL(request.url).searchParams.get("token")?.trim() ?? ""
  const verified = verifyActionToken(token)
  if (!verified.ok) {
    const status = verified.reason === "expired" ? 410 : 400
    return NextResponse.json(
      { ok: false, code: verified.reason, message: verified.reason === "expired" ? "这条打卡链接已过期。" : "打卡链接无效。" },
      { status }
    )
  }

  let existingAction: string | null = null
  if (isDietStoreConfigured()) {
    try {
      const rows = await listDietCheckins(verified.payload.userToken, verified.payload.date)
      existingAction = rows.find((row) => row.windowSlot === verified.payload.slot)?.action ?? null
    } catch {
      existingAction = null
    }
  }

  return NextResponse.json({
    ok: true,
    preview: true,
    date: verified.payload.date,
    windowSlot: verified.payload.slot,
    existingAction,
  })
}

import { NextResponse } from "next/server"

import { checkinDietBuddySession, isDietStoreConfigured, upsertDietCheckin } from "@/lib/diet/api"
import { normalizeDietBuddyCode } from "@/lib/diet/buddy"
import { loadDietBuddyPublicSession } from "@/lib/diet/buddy-session"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { isDietCheckinAction, resolveDietDate, resolveWindowSlot } from "@/lib/diet/time"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request, context: { params: Promise<{ code: string }> }) {
  if (!dietFlags.moduleEnabled || !dietFlags.buddyEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "合盘功能暂未开放。" }, { status: 503 })
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, message: "合盘服务未配置。" }, { status: 503 })
  }

  const { code: raw } = await context.params
  const code = normalizeDietBuddyCode(raw)
  if (!code) {
    return NextResponse.json({ ok: false, message: "邀请码无效。" }, { status: 404 })
  }

  const body = (await request.json().catch(() => ({}))) as { action?: unknown }
  if (!isDietCheckinAction(body.action)) {
    return NextResponse.json({ ok: false, message: "请选择打卡结果。" }, { status: 400 })
  }

  try {
    const loaded = await loadDietBuddyPublicSession(code)
    if (!loaded.ok) {
      const payload = { ok: false, message: loaded.message }
      return loaded.actor ? dietJson(payload, loaded.actor, { status: loaded.status }) : NextResponse.json(payload, { status: loaded.status })
    }
    if (!loaded.session.role) {
      return dietJson({ ok: false, message: "仅本局发起方或已加入的搭子可打卡。" }, loaded.actor, { status: 403 })
    }

    const saved = await checkinDietBuddySession(code, { role: loaded.session.role, action: body.action })
    if (!saved.ok) {
      return dietJson(
        { ok: false, message: typeof saved.payload.message === "string" ? saved.payload.message : "合盘打卡失败。" },
        loaded.actor,
        { status: saved.status }
      )
    }

    try {
      await upsertDietCheckin({
        userToken: loaded.actor.userToken,
        checkinDate: resolveDietDate(new Date(), loaded.actor.timeZone),
        windowSlot: resolveWindowSlot(new Date(), loaded.actor.timeZone),
        action: body.action,
        source: "buddy_receipt",
        userTz: loaded.actor.timeZone,
      })
    } catch {
      // Session check-in already saved; personal daily row is best-effort.
    }

    return dietJson(
      {
        ok: true,
        status: saved.payload.status,
        hostCheckin: saved.payload.hostCheckin,
        buddyCheckin: saved.payload.buddyCheckin,
        role: loaded.session.role,
      },
      loaded.actor
    )
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "合盘打卡失败。" },
      { status: 503 }
    )
  }
}

import { NextResponse } from "next/server"

import { isDietStoreConfigured } from "@/lib/diet/api"
import { normalizeDietBuddyCode } from "@/lib/diet/buddy"
import { loadDietBuddyPublicSession } from "@/lib/diet/buddy-session"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  if (!dietFlags.moduleEnabled || !dietFlags.buddyEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "合盘功能暂未开放。" }, { status: 503 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, message: "合盘服务未配置。" }, { status: 503 })
  }

  const { code: raw } = await context.params
  const code = normalizeDietBuddyCode(raw)
  if (!code) {
    return NextResponse.json({ ok: false, message: "邀请码无效。" }, { status: 404 })
  }

  try {
    const loaded = await loadDietBuddyPublicSession(code)
    if (!loaded.ok) {
      const body = { ok: false, message: loaded.message }
      return loaded.actor ? dietJson(body, loaded.actor, { status: loaded.status }) : NextResponse.json(body, { status: loaded.status })
    }
    return dietJson({ ok: true, ...loaded.session }, loaded.actor)
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "读取合盘失败。" },
      { status: 503 }
    )
  }
}

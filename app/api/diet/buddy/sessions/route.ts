import { NextResponse } from "next/server"

import { createDietBuddySession, isDietStoreConfigured } from "@/lib/diet/api"
import { resolveDietActor } from "@/lib/diet/auth-bridge"
import { dietBuddyUrl, isDietBuddyScene } from "@/lib/diet/buddy"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { resolveDietElementBucket } from "@/lib/diet/profile"
import { resolveDietDate } from "@/lib/diet/time"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled || !dietFlags.buddyEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "合盘功能暂未开放。" }, { status: 503 })
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, message: "合盘服务未配置。" }, { status: 503 })
  }

  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "合盘身份未配置。" }, { status: 503 })
  }
  if (actor.kind !== "user") {
    return NextResponse.json({ ok: false, code: "AUTH_REQUIRED", message: "登录后才能开一局饭局。" }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as { sceneTag?: unknown }
  if (!isDietBuddyScene(body.sceneTag)) {
    return NextResponse.json({ ok: false, message: "请选择饭局场景。" }, { status: 400 })
  }

  try {
    const created = await createDietBuddySession({
      hostUserToken: actor.userToken,
      sceneTag: body.sceneTag,
      hostSnapshot: JSON.stringify({ elementBucket: await resolveDietElementBucket() }),
      createdDate: resolveDietDate(new Date(), actor.timeZone),
    })
    if (!created.ok) {
      return dietJson(
        { ok: false, message: typeof created.payload.message === "string" ? created.payload.message : "开局失败。" },
        actor,
        { status: created.status }
      )
    }
    const inviteCode = typeof created.payload.inviteCode === "string" ? created.payload.inviteCode : ""
    return dietJson(
      {
        ok: true,
        inviteCode,
        sharePath: dietBuddyUrl(inviteCode, request.headers.get("host")),
        sceneTag: created.payload.sceneTag,
        expiresAt: created.payload.expiresAt,
        remainingToday: created.payload.remainingToday,
      },
      actor
    )
  } catch (error) {
    return dietJson({ ok: false, message: error instanceof Error ? error.message : "开局失败。" }, actor, { status: 503 })
  }
}

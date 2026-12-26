import { NextResponse } from "next/server"

import { createDietShareCard, hitDietRateLimit, isDietStoreConfigured } from "@/lib/diet/api"
import { resolveDietActor } from "@/lib/diet/auth-bridge"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { dietShareUrl, hashDietRateKey, isShareSceneTag, sanitizeShareReading } from "@/lib/diet/share"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "分享功能暂未开放。" }, { status: 503 })
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, message: "分享服务未配置。" }, { status: 503 })
  }

  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "分享身份未配置。" }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as {
    sceneTag?: unknown
    dateText?: unknown
    solarTerm?: unknown
    reading?: unknown
  }
  const dateText = typeof body.dateText === "string" ? body.dateText.trim() : ""
  const solarTerm = typeof body.solarTerm === "string" ? body.solarTerm.trim() : ""
  const reading = sanitizeShareReading(body.reading)
  if (!isShareSceneTag(body.sceneTag) || !/^\d{4}-\d{2}-\d{2}$/.test(dateText) || !solarTerm || solarTerm.length > 24 || !reading) {
    return dietJson({ ok: false, message: "这张签还不能公开分享。" }, actor, { status: 400 })
  }

  try {
    const limited = await hitDietRateLimit({
      bucketKey: hashDietRateKey("share", actor.userToken),
      limit: 10,
      windowSeconds: 3600,
    })
    if (!limited.ok) {
      return dietJson(
        { ok: false, message: typeof limited.payload.message === "string" ? limited.payload.message : "分享太频繁，请稍后再试。" },
        actor,
        { status: limited.status }
      )
    }

    const created = await createDietShareCard({
      sceneTag: body.sceneTag,
      dateText,
      solarTerm,
      payload: JSON.stringify(reading),
    })
    if (!created.ok) {
      return dietJson(
        { ok: false, message: typeof created.payload.message === "string" ? created.payload.message : "分享失败。" },
        actor,
        { status: created.status }
      )
    }

    const shareId = typeof created.payload.shareId === "string" ? created.payload.shareId : ""
    return dietJson(
      {
        ok: true,
        shareId,
        sharePath: dietShareUrl(shareId, request.headers.get("host")),
        expiresAt: created.payload.expiresAt,
      },
      actor
    )
  } catch (error) {
    return dietJson({ ok: false, message: error instanceof Error ? error.message : "分享失败。" }, actor, { status: 503 })
  }
}

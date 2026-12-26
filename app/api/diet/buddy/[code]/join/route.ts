import { NextResponse } from "next/server"

import { getDietBuddySession, isDietStoreConfigured, joinDietBuddySession } from "@/lib/diet/api"
import { resolveDietActor } from "@/lib/diet/auth-bridge"
import {
  buildDietBuddyPayload,
  dietBuddyCookieName,
  dietBuddyCookieOptions,
  hashDietBuddyVisitor,
  hashDietBuddyVisitorKey,
  isDietBuddyMood,
  isDietBuddyScene,
  normalizeDietBuddyCode,
  parseDietBuddyPayload,
  signDietBuddyClaim,
} from "@/lib/diet/buddy"
import { guardBuddyPayload } from "@/lib/diet/compliance"
import { isDietElementBucket } from "@/lib/diet/elements"
import { dietFlags } from "@/lib/diet/flags"
import { dietJson } from "@/lib/diet/http"
import { rewriteBuddyPayloadWithDeepSeek } from "@/lib/diet/llm"
import { isDietLlmRewriteAllowed } from "@/lib/diet/observe"
import { isAllowedDietOrigin } from "@/lib/diet/origin"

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

  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "合盘身份未配置。" }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as { birthMonth?: unknown; moodTag?: unknown }
  const birthMonth = typeof body.birthMonth === "number" ? body.birthMonth : Number(body.birthMonth)
  if (!Number.isInteger(birthMonth) || birthMonth < 1 || birthMonth > 12 || !isDietBuddyMood(body.moodTag)) {
    return dietJson({ ok: false, message: "请选择出生月份和此刻心情。" }, actor, { status: 400 })
  }

  try {
    const current = await getDietBuddySession(code)
    if (!current.ok) {
      return dietJson(
        {
          ok: false,
          message: typeof current.payload.message === "string" ? current.payload.message : "这局合盘签不存在。",
        },
        actor,
        { status: current.status }
      )
    }
    const hostUserToken = typeof current.payload.hostUserToken === "string" ? current.payload.hostUserToken : ""
    if (actor.kind === "user" && actor.userToken === hostUserToken) {
      return dietJson({ ok: false, message: "发起人不用再以搭子身份加入。" }, actor, { status: 400 })
    }
    const sessionId = typeof current.payload.sessionId === "string" ? current.payload.sessionId : ""
    const sceneTag = current.payload.sceneTag
    if (!sessionId || !isDietBuddyScene(sceneTag)) {
      return dietJson({ ok: false, message: "合盘资料不完整。" }, actor, { status: 503 })
    }

    const built = buildDietBuddyPayload(sessionId, sceneTag)
    const alreadyMatched =
      current.payload.status === "matched" || current.payload.status === "completed" || Boolean(current.payload.payload)
    let payload = built.payload
    if (!alreadyMatched) {
      let hostBucket = "balance"
      if (typeof current.payload.hostSnapshot === "string") {
        try {
          const snapshot = JSON.parse(current.payload.hostSnapshot) as { elementBucket?: unknown }
          if (isDietElementBucket(snapshot.elementBucket)) hostBucket = snapshot.elementBucket
        } catch {
          hostBucket = "balance"
        }
      }
      const rewritten = (await isDietLlmRewriteAllowed())
        ? await rewriteBuddyPayloadWithDeepSeek({
            sceneTag,
            hostBucket,
            birthMonth,
            moodTag: body.moodTag,
            draft: built.payload,
          })
        : null
      payload = guardBuddyPayload(built.payload, rewritten)
    }
    const joined = await joinDietBuddySession(code, {
      birthMonth,
      moodTag: body.moodTag,
      visitorHash: hashDietBuddyVisitor(code, actor.userToken),
      visitorKey: hashDietBuddyVisitorKey(actor.userToken),
      resultSeed: built.seed,
      payload: JSON.stringify(payload),
    })
    if (!joined.ok) {
      return dietJson(
        { ok: false, message: typeof joined.payload.message === "string" ? joined.payload.message : "加入失败。" },
        actor,
        { status: joined.status }
      )
    }

    const claim = signDietBuddyClaim(sessionId)
    const response = dietJson(
      {
        ok: true,
        idempotent: joined.payload.idempotent === true,
        status: joined.payload.status,
        payload: parseDietBuddyPayload(joined.payload.payload) ?? payload,
      },
      actor
    )
    if (claim) {
      response.cookies.set(dietBuddyCookieName(code), claim, dietBuddyCookieOptions())
    }
    return response
  } catch (error) {
    return dietJson({ ok: false, message: error instanceof Error ? error.message : "加入失败。" }, actor, {
      status: 503,
    })
  }
}

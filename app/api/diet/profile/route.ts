import { NextResponse } from "next/server"

import { getDietProfile, isDietStoreConfigured, upsertDietProfile } from "@/lib/diet/api"
import { resolveDietActor } from "@/lib/diet/auth-bridge"
import { elementBucketFromBirthDate, isBirthDate, isBirthTime } from "@/lib/diet/elements"
import { dietFlags } from "@/lib/diet/flags"
import { lifePathFromSolarDate } from "@/lib/diet/life-path"
import { resolveDietBirthFromLunar, resolveDietBirthFromSolar } from "@/lib/diet/lunar"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { canUseDietProfileCrypto, decryptDietProfile, encryptDietProfile } from "@/lib/diet/profile-crypto"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json(
      { ok: false, code: "MODULE_DISABLED", message: "当前模块维护中，请稍后再试。" },
      { status: 503 }
    )
  }

  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "命盘身份未配置。" }, { status: 503 })
  }

  if (actor.kind !== "user") {
    return NextResponse.json({ ok: true, saved: false, loginRequired: true, elementBucket: "balance" })
  }
  if (!isDietStoreConfigured() || !canUseDietProfileCrypto()) {
    return NextResponse.json({ ok: false, message: "命盘服务未配置。" }, { status: 503 })
  }

  try {
    const payload = await getDietProfile(actor.userToken)
    if (payload.saved !== true) {
      return NextResponse.json({ ok: true, saved: false, loginRequired: false, elementBucket: "balance" })
    }
    const plain =
      typeof payload.cipherBlob === "string" &&
      typeof payload.cipherIv === "string" &&
      typeof payload.cipherTag === "string"
        ? decryptDietProfile({
            cipherBlob: payload.cipherBlob,
            cipherIv: payload.cipherIv,
            cipherTag: payload.cipherTag,
          })
        : null
    const resolved = plain?.birthDate ? resolveDietBirthFromSolar(plain.birthDate) : null
    return NextResponse.json({
      ok: true,
      saved: true,
      loginRequired: false,
      elementBucket: payload.elementBucket ?? "balance",
      isThreePillars: payload.isThreePillars !== false,
      birthDate: plain?.birthDate ?? "",
      birthTime: plain?.birthTime ?? "",
      lunar: resolved?.lunar ?? null,
      lunarLabel: resolved?.lunarLabel ?? "",
      lifePath: resolved ? lifePathFromSolarDate(resolved.solarDate) : null,
    })
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "读取命盘失败。" },
      { status: 503 }
    )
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

  let actor
  try {
    actor = await resolveDietActor()
  } catch {
    return NextResponse.json({ ok: false, message: "命盘身份未配置。" }, { status: 503 })
  }
  if (actor.kind !== "user") {
    return NextResponse.json({ ok: false, code: "AUTH_REQUIRED", message: "登录后才能保存出生信息。" }, { status: 401 })
  }
  if (!isDietStoreConfigured() || !canUseDietProfileCrypto()) {
    return NextResponse.json({ ok: false, message: "命盘服务未配置。" }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as {
    birthDate?: unknown
    birthTime?: unknown
    lunarYear?: unknown
    lunarMonth?: unknown
    lunarDay?: unknown
    lunarLeap?: unknown
  }
  const resolved =
    typeof body.birthDate === "string" && isBirthDate(body.birthDate)
      ? resolveDietBirthFromSolar(body.birthDate)
      : resolveDietBirthFromLunar({
          year: Number(body.lunarYear),
          month: Number(body.lunarMonth),
          day: Number(body.lunarDay),
          leap: body.lunarLeap === true,
        })
  if (!resolved) {
    return NextResponse.json({ ok: false, message: "请填写有效的农历生日。" }, { status: 400 })
  }
  const birthTime = typeof body.birthTime === "string" ? body.birthTime.trim() : ""
  if (birthTime && !isBirthTime(birthTime)) {
    return NextResponse.json({ ok: false, message: "出生时间格式无效。" }, { status: 400 })
  }

  try {
    const encrypted = encryptDietProfile({
      birthDate: resolved.solarDate,
      birthTime: birthTime || undefined,
      timeZone: actor.timeZone,
    })
    const saved = await upsertDietProfile({
      userToken: actor.userToken,
      keyVersion: encrypted.keyVersion,
      cipherBlob: encrypted.cipherBlob,
      cipherIv: encrypted.cipherIv,
      cipherTag: encrypted.cipherTag,
      elementBucket: elementBucketFromBirthDate(resolved.solarDate),
      isThreePillars: !birthTime,
    })
    return NextResponse.json({
      ok: true,
      saved: true,
      elementBucket: saved.elementBucket,
      isThreePillars: saved.isThreePillars,
      birthDate: resolved.solarDate,
      lunar: resolved.lunar,
      lunarLabel: resolved.lunarLabel,
      lifePath: lifePathFromSolarDate(resolved.solarDate),
    })
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "保存命盘失败。" },
      { status: 503 }
    )
  }
}

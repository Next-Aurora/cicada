import { NextResponse } from "next/server"

import { isBirthTime } from "@/lib/diet/elements"
import { dietFlags } from "@/lib/diet/flags"
import { lifePathFromSolarDate } from "@/lib/diet/life-path"
import { resolveDietBirthFromLunar, resolveDietBirthFromSolar } from "@/lib/diet/lunar"
import { isAllowedDietOrigin } from "@/lib/diet/origin"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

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

  const body = (await request.json().catch(() => ({}))) as {
    lunarYear?: unknown
    lunarMonth?: unknown
    lunarDay?: unknown
    lunarLeap?: unknown
    solarDate?: unknown
    birthTime?: unknown
  }
  const birthTime = typeof body.birthTime === "string" ? body.birthTime.trim() : ""
  if (birthTime && !isBirthTime(birthTime)) {
    return NextResponse.json({ ok: false, message: "出生时间格式无效。" }, { status: 400 })
  }

  const resolved =
    typeof body.solarDate === "string"
      ? resolveDietBirthFromSolar(body.solarDate)
      : resolveDietBirthFromLunar({
          year: Number(body.lunarYear),
          month: Number(body.lunarMonth),
          day: Number(body.lunarDay),
          leap: body.lunarLeap === true,
        })
  const lifePath = resolved ? lifePathFromSolarDate(resolved.solarDate) : null
  if (!resolved || !lifePath) {
    return NextResponse.json({ ok: false, message: "请填写有效的农历生日。" }, { status: 400 })
  }

  return NextResponse.json({
    ok: true,
    solarDate: resolved.solarDate,
    lunar: resolved.lunar,
    lunarLabel: resolved.lunarLabel,
    birthTime,
    lifePath,
  })
}

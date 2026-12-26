import { NextResponse } from "next/server"

import { isBirthDate, isBirthTime } from "@/lib/diet/elements"
import { dietFlags } from "@/lib/diet/flags"
import { isAllowedDietOrigin } from "@/lib/diet/origin"
import { resolveDietSavedBirthDate } from "@/lib/diet/profile"
import { serveDietLifeReport } from "@/lib/diet/serve-life"
import { getLocale } from "@/lib/i18n/get-locale"
import { isLocale } from "@/lib/i18n/locale"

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
    birthDate?: unknown
    birthTime?: unknown
    locale?: unknown
  }
  const savedBirthDate = await resolveDietSavedBirthDate()
  const birthDate = savedBirthDate ?? (isBirthDate(body.birthDate) ? body.birthDate : null)
  if (!birthDate) {
    return NextResponse.json({ ok: false, message: "请先填写农历生日。" }, { status: 400 })
  }
  const birthTime = typeof body.birthTime === "string" ? body.birthTime.trim() : ""
  if (birthTime && !isBirthTime(birthTime)) {
    return NextResponse.json({ ok: false, message: "出生时间格式无效。" }, { status: 400 })
  }

  const requestedLocale = typeof body.locale === "string" ? body.locale : null
  const locale = isLocale(requestedLocale) ? requestedLocale : await getLocale()
  const served = await serveDietLifeReport({ solarDate: birthDate, birthTime, locale })
  if (!served) {
    return NextResponse.json({ ok: false, message: "生命数字专页暂时不可用，请稍后再试。" }, { status: 400 })
  }

  return NextResponse.json({
    ok: true,
    lifePath: served.lifePath,
    source: served.source,
    report: served.report,
  })
}

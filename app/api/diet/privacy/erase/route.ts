import { cookies, headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { eraseDietData, isDietStoreConfigured } from "@/lib/diet/api"
import { deriveUserToken, DIET_GUEST_COOKIE, dietGuestCookieOptions, resolveDietActor } from "@/lib/diet/auth-bridge"
import { DIET_BUDDY_COOKIE_PREFIX, dietBuddyCookieOptions, hashDietBuddyVisitorKey } from "@/lib/diet/buddy"
import { dietFlags } from "@/lib/diet/flags"
import { isAllowedDietOrigin } from "@/lib/diet/origin"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return NextResponse.json({ ok: false, code: "MODULE_DISABLED", message: "删号功能暂未开放。" }, { status: 503 })
  }
  if (!isAllowedDietOrigin(request)) {
    return NextResponse.json({ ok: false, message: "请求来源无效。" }, { status: 403 })
  }
  if (!isDietStoreConfigured()) {
    return NextResponse.json({ ok: false, message: "删号服务未配置。" }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, code: "AUTH_REQUIRED", message: "登录后才能删除命途减肥数据。" }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as { confirm?: unknown }
  if (body.confirm !== true) {
    return NextResponse.json({ ok: false, code: "CONFIRM_REQUIRED", message: "请确认删除后将无法恢复。" }, { status: 400 })
  }

  try {
    const actor = await resolveDietActor()
    if (actor.kind !== "user") {
      return NextResponse.json({ ok: false, code: "AUTH_REQUIRED", message: "登录后才能删除命途减肥数据。" }, { status: 401 })
    }

    const erased = await eraseDietData({
      userToken: actor.userToken,
      derivedKey: deriveUserToken(session.user.id),
      visitorKey: hashDietBuddyVisitorKey(actor.userToken),
    })
    if (!erased.ok) {
      return NextResponse.json(
        { ok: false, message: typeof erased.payload.message === "string" ? erased.payload.message : "删除失败。" },
        { status: erased.status }
      )
    }

    const response = NextResponse.json({
      ok: true,
      deletedAt: erased.payload.deletedAt,
      message: "命盘、打卡和合盘记录已删除。主站账号仍保留。",
    })
    const guest = dietGuestCookieOptions()
    response.cookies.set(DIET_GUEST_COOKIE, "", { ...guest, maxAge: 0 })
    const jar = await cookies()
    const buddy = dietBuddyCookieOptions()
    for (const cookie of jar.getAll()) {
      if (cookie.name.startsWith(DIET_BUDDY_COOKIE_PREFIX)) {
        response.cookies.set(cookie.name, "", { ...buddy, maxAge: 0 })
      }
    }
    return response
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "删除失败。" },
      { status: 503 }
    )
  }
}

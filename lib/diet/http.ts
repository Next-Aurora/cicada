import { NextResponse } from "next/server"

import { DIET_GUEST_COOKIE, type DietActor, dietGuestCookieOptions } from "./auth-bridge"

export function dietJson(body: unknown, actor: DietActor, init?: { status?: number }) {
  const response = NextResponse.json(body, { status: init?.status ?? 200 })
  if (actor.guestCookieToSet) {
    response.cookies.set(DIET_GUEST_COOKIE, actor.guestCookieToSet, dietGuestCookieOptions())
  }
  return response
}

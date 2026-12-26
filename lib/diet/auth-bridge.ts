import { cookies, headers } from "next/headers"
import crypto from "node:crypto"

import { auth } from "@/lib/auth"
import { sharedCookieDomain } from "@/lib/cookie-domain"

import { getDietActorToken, isDietStoreConfigured } from "./api"

export const DIET_GUEST_COOKIE = "diet_guest"

export interface DietActor {
  kind: "guest" | "user"
  userToken: string
  timeZone: string
  guestCookieToSet?: string
}

function userTokenSalt() {
  return process.env.DESTINY_USER_TOKEN_SALT?.trim() || (process.env.NODE_ENV === "production" ? "" : "dev_user_token_salt")
}

export function deriveUserToken(legacyUserId: string) {
  const salt = userTokenSalt()
  if (!salt) {
    throw new Error("DESTINY_USER_TOKEN_SALT is required")
  }
  const digest = crypto.createHmac("sha256", salt).update(legacyUserId).digest("hex").slice(0, 32)
  return `u_${digest}`
}

export function guestTokenFromCookie(guestId: string) {
  return `g_${guestId.slice(0, 32)}`
}

export function createGuestId() {
  return crypto.randomBytes(16).toString("hex")
}

export async function resolveDietActor(): Promise<DietActor> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user?.id) {
    const derivedKey = deriveUserToken(session.user.id)
    return {
      kind: "user",
      userToken: await resolveMappedUserToken(derivedKey),
      timeZone: "Asia/Hong_Kong",
    }
  }

  const jar = await cookies()
  const existing = jar.get(DIET_GUEST_COOKIE)?.value?.trim() ?? ""
  if (/^[a-f0-9]{32}$/.test(existing)) {
    return {
      kind: "guest",
      userToken: guestTokenFromCookie(existing),
      timeZone: "Asia/Hong_Kong",
    }
  }

  const guestId = createGuestId()
  return {
    kind: "guest",
    userToken: guestTokenFromCookie(guestId),
    timeZone: "Asia/Hong_Kong",
    guestCookieToSet: guestId,
  }
}

async function resolveMappedUserToken(derivedKey: string) {
  if (!isDietStoreConfigured()) return derivedKey
  const mapped = await getDietActorToken(derivedKey)
  if (mapped.status === 404) return derivedKey
  if (!mapped.ok) {
    throw new Error("DIET_ACTOR_LOOKUP_FAILED")
  }
  return typeof mapped.payload.userToken === "string" && mapped.payload.userToken ? mapped.payload.userToken : derivedKey
}

export function dietGuestCookieOptions() {
  const domain = sharedCookieDomain()
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    ...(domain ? { domain } : {}),
  }
}

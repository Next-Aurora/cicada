import crypto from "node:crypto"

import {
  DIET_BUDDY_MOODS,
  DIET_BUDDY_SCENES,
  type DietBuddyMood,
  type DietBuddyPayload,
  type DietBuddyScene,
} from "./types"

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"

export const DIET_BUDDY_COOKIE_PREFIX = "diet_buddy_"

function claimSecret() {
  return (
    process.env.DESTINY_USER_TOKEN_SALT?.trim() || (process.env.NODE_ENV === "production" ? "" : "dev_user_token_salt")
  )
}

export function isDietBuddyScene(value: unknown): value is DietBuddyScene {
  return typeof value === "string" && (DIET_BUDDY_SCENES as readonly string[]).includes(value)
}

export function isDietBuddyMood(value: unknown): value is DietBuddyMood {
  return typeof value === "string" && (DIET_BUDDY_MOODS as readonly string[]).includes(value)
}

export function isDietBuddyCode(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length === 8 &&
    value
      .toUpperCase()
      .split("")
      .every((ch) => CODE_ALPHABET.includes(ch))
  )
}

export function normalizeDietBuddyCode(value: string) {
  const code = value.trim().toUpperCase()
  return isDietBuddyCode(code) ? code : null
}

export function dietBuddyCookieName(code: string) {
  return `${DIET_BUDDY_COOKIE_PREFIX}${code}`
}

export function signDietBuddyClaim(sessionId: string) {
  const secret = claimSecret()
  if (!secret) return null
  const sig = crypto.createHmac("sha256", secret).update(`${sessionId}:buddy`).digest("hex")
  return `${sessionId}.${sig}`
}

export function verifyDietBuddyClaim(cookieValue: string | undefined, sessionId: string) {
  if (!cookieValue) return false
  const [sid, sig] = cookieValue.split(".")
  if (sid !== sessionId || !sig) return false
  const expected = signDietBuddyClaim(sessionId)
  if (!expected) return false
  const actual = Buffer.from(cookieValue)
  const wanted = Buffer.from(expected)
  return actual.length === wanted.length && crypto.timingSafeEqual(actual, wanted)
}

export function hashDietBuddyVisitor(code: string, visitorId: string) {
  const secret = claimSecret()
  if (!secret) throw new Error("DESTINY_USER_TOKEN_SALT is required")
  return crypto.createHmac("sha256", secret).update(`${code}:${visitorId}`).digest("hex")
}

export function hashDietBuddyVisitorKey(visitorId: string) {
  const secret = claimSecret()
  if (!secret) throw new Error("DESTINY_USER_TOKEN_SALT is required")
  return crypto.createHmac("sha256", secret).update(`visitor:${visitorId}`).digest("hex")
}

export function dietBuddyCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 48,
  }
}

export function buildDietBuddyPayload(
  sessionId: string,
  sceneTag: DietBuddyScene
): { seed: string; payload: DietBuddyPayload } {
  const seed = crypto.createHash("sha256").update(`${sessionId}:${sceneTag}`).digest("hex")
  const flip = Number.parseInt(seed.slice(0, 2), 16) % 2 === 0
  const sceneCopy: Record<DietBuddyScene, { title: string; pact: string; wager: string }> = {
    hotpot: {
      title: "水火既济 · 默契控场签",
      pact: "上菜后先各夹一筷子绿叶菜，再动肥牛。",
      wager: "谁先加第二份麻酱，谁请喝一杯无糖茶。",
    },
    milk_tea: {
      title: "清润相伴 · 少糖同频签",
      pact: "点单时先把糖度和小料说清楚，再决定要不要加料。",
      wager: "谁先续第二杯全糖，谁去接一杯温水。",
    },
    bbq: {
      title: "烟火有度 · 分食同桌签",
      pact: "先烤肉和蔬菜，主食留到后半段再决定。",
      wager: "谁先连吃三串不歇筷，谁负责给大家倒水。",
    },
    light_meal: {
      title: "轻食对坐 · 刚好就好签",
      pact: "先把这一餐吃完整，不边吃边再点一份。",
      wager: "谁先说再来一份甜品，谁陪对方走五分钟。",
    },
  }
  const copy = sceneCopy[sceneTag]
  return {
    seed,
    payload: {
      sessionTitle: copy.title,
      roles: {
        host: flip
          ? { label: "稳重控场", duty: "守住先菜后肉与汤底温度" }
          : { label: "氛围破冰", duty: "提醒别连喝三杯冰饮" },
        buddy: flip
          ? { label: "随性守门", duty: "拦住顺手加的双份小料" }
          : { label: "节奏定锚", duty: "把关主食与含糖饮料节奏" },
      },
      sharedPact: copy.pact,
      wagerHint: copy.wager,
      closingNote: "今晚不卷热量，只卷互相不硬撑。",
    },
  }
}

export function parseDietBuddyPayload(value: unknown): DietBuddyPayload | null {
  if (typeof value === "string" && value) {
    try {
      return parseDietBuddyPayload(JSON.parse(value) as unknown)
    } catch {
      return null
    }
  }
  if (!value || typeof value !== "object") return null
  const payload = value as DietBuddyPayload
  if (typeof payload.sessionTitle !== "string" || !payload.roles?.host || !payload.roles?.buddy) return null
  return payload
}

export function dietBuddyPath(code: string, onDietHost: boolean) {
  return onDietHost ? `/buddy/${code}` : `/diet/buddy/${code}`
}

export function dietBuddyUrl(code: string, requestHost: string | null) {
  const originHost = requestHost?.split(":")[0]?.toLowerCase() ?? ""
  const onDietHost = originHost === "diet.localhost" || originHost.startsWith("diet.")
  return dietBuddyPath(code, onDietHost)
}

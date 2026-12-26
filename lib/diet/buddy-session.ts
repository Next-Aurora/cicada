import { cookies } from "next/headers"

import { getDietBuddySession } from "./api"
import { type DietActor, resolveDietActor } from "./auth-bridge"
import { dietBuddyCookieName, verifyDietBuddyClaim } from "./buddy"
import { isDietElementBucket } from "./elements"
import type { DietBuddyPayload } from "./types"

export interface DietBuddyPublicSession {
  sessionId: string
  inviteCode: string
  sceneTag: string
  status: string
  hostBucket: string
  payload: DietBuddyPayload | null
  hostCheckin: string | null
  buddyCheckin: string | null
  role: "host" | "buddy" | null
  canCheckin: boolean
}

function parsePayload(value: unknown): DietBuddyPayload | null {
  if (typeof value !== "string" || !value) return null
  try {
    const parsed = JSON.parse(value) as DietBuddyPayload
    if (!parsed || typeof parsed.sessionTitle !== "string") return null
    return parsed
  } catch {
    return null
  }
}

function hostBucketFromSnapshot(snapshot: unknown) {
  if (typeof snapshot !== "string" || !snapshot) return "balance"
  try {
    const parsed = JSON.parse(snapshot) as { elementBucket?: unknown }
    return isDietElementBucket(parsed.elementBucket) ? parsed.elementBucket : "balance"
  } catch {
    return "balance"
  }
}

export async function loadDietBuddyPublicSession(code: string): Promise<
  | { ok: true; actor: DietActor; session: DietBuddyPublicSession }
  | { ok: false; status: number; message: string; actor?: DietActor }
> {
  const actor = await resolveDietActor()
  const result = await getDietBuddySession(code)
  if (!result.ok) {
    return {
      ok: false,
      status: result.status,
      message: typeof result.payload.message === "string" ? result.payload.message : "这局合盘签不存在。",
      actor,
    }
  }

  const sessionId = typeof result.payload.sessionId === "string" ? result.payload.sessionId : ""
  const hostUserToken = typeof result.payload.hostUserToken === "string" ? result.payload.hostUserToken : ""
  const jar = await cookies()
  const isHost = actor.kind === "user" && actor.userToken === hostUserToken
  const isBuddy = verifyDietBuddyClaim(jar.get(dietBuddyCookieName(code))?.value, sessionId)
  const role = isHost ? "host" : isBuddy ? "buddy" : null

  return {
    ok: true,
    actor,
    session: {
      sessionId,
      inviteCode: typeof result.payload.inviteCode === "string" ? result.payload.inviteCode : code,
      sceneTag: typeof result.payload.sceneTag === "string" ? result.payload.sceneTag : "",
      status: typeof result.payload.status === "string" ? result.payload.status : "open",
      hostBucket: hostBucketFromSnapshot(result.payload.hostSnapshot),
      payload: parsePayload(result.payload.payload),
      hostCheckin: typeof result.payload.hostCheckin === "string" ? result.payload.hostCheckin : null,
      buddyCheckin: typeof result.payload.buddyCheckin === "string" ? result.payload.buddyCheckin : null,
      role,
      canCheckin: Boolean(role && result.payload.payload),
    },
  }
}

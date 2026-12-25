import crypto from "node:crypto"

import { isDietWindowSlot } from "./time"
import type { DietWindowSlot } from "./types"

export interface ActionTokenPayload {
  userToken: string
  date: string
  slot: DietWindowSlot
  exp: number
  nonce: string
}

function actionTokenSecret() {
  return process.env.ACTION_TOKEN_SECRET?.trim() || (process.env.NODE_ENV === "production" ? "" : "dev_only_action_secret")
}

const b64uEnc = (buf: Buffer | string) =>
  Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")

const b64uDec = (str: string) => {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/")
  return Buffer.from(padded + "=".repeat((4 - (padded.length % 4)) % 4), "base64")
}

export function canSignActionToken() {
  return Boolean(actionTokenSecret())
}

export function signActionToken(
  params: Omit<ActionTokenPayload, "exp" | "nonce">,
  ttlSeconds = 12 * 3600
): string | null {
  const secret = actionTokenSecret()
  if (!secret) return null
  const payload: ActionTokenPayload = {
    ...params,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    nonce: crypto.randomBytes(6).toString("hex"),
  }
  const encoded = b64uEnc(JSON.stringify(payload))
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest()
  return `${encoded}.${b64uEnc(sig)}`
}

export function verifyActionToken(
  token: string
): { ok: true; payload: ActionTokenPayload } | { ok: false; reason: "malformed" | "invalid_sig" | "expired" | "unconfigured" } {
  const secret = actionTokenSecret()
  if (!secret) return { ok: false, reason: "unconfigured" }
  const parts = token.split(".")
  if (parts.length !== 2) return { ok: false, reason: "malformed" }
  const [encoded, sigStr] = parts
  if (!encoded || !sigStr) return { ok: false, reason: "malformed" }
  const expected = crypto.createHmac("sha256", secret).update(encoded).digest()
  let actual: Buffer
  try {
    actual = b64uDec(sigStr)
  } catch {
    return { ok: false, reason: "malformed" }
  }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return { ok: false, reason: "invalid_sig" }
  }
  let payload: ActionTokenPayload
  try {
    payload = JSON.parse(b64uDec(encoded).toString("utf8")) as ActionTokenPayload
  } catch {
    return { ok: false, reason: "malformed" }
  }
  if (
    typeof payload.userToken !== "string" ||
    typeof payload.date !== "string" ||
    !isDietWindowSlot(payload.slot) ||
    typeof payload.exp !== "number" ||
    typeof payload.nonce !== "string"
  ) {
    return { ok: false, reason: "malformed" }
  }
  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return { ok: false, reason: "expired" }
  }
  return { ok: true, payload }
}

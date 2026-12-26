import { getDietProfile, isDietStoreConfigured } from "./api"
import { resolveDietActor } from "./auth-bridge"
import { isDietElementBucket } from "./elements"
import type { DietElementBucket } from "./types"

export async function resolveDietElementBucket(): Promise<DietElementBucket> {
  try {
    const actor = await resolveDietActor()
    if (actor.kind !== "user" || !isDietStoreConfigured()) return "balance"
    const payload = await getDietProfile(actor.userToken)
    return payload.saved === true && isDietElementBucket(payload.elementBucket) ? payload.elementBucket : "balance"
  } catch {
    return "balance"
  }
}

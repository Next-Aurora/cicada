import { getDietProfile, isDietStoreConfigured } from "./api"
import { resolveDietActor } from "./auth-bridge"
import { elementBucketFromBirthDate, isBirthDate, isDietElementBucket } from "./elements"
import { decryptDietProfile } from "./profile-crypto"
import type { DietElementBucket } from "./types"

export async function resolveDietSavedBirthDate(): Promise<string | null> {
  try {
    const actor = await resolveDietActor()
    if (actor.kind !== "user" || !isDietStoreConfigured()) return null
    const payload = await getDietProfile(actor.userToken)
    if (payload.saved !== true) return null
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
    return plain && isBirthDate(plain.birthDate) ? plain.birthDate : null
  } catch {
    return null
  }
}

export async function resolveDietElementBucket(birthDate?: string | null): Promise<DietElementBucket> {
  if (birthDate && isBirthDate(birthDate)) return elementBucketFromBirthDate(birthDate)
  try {
    const actor = await resolveDietActor()
    if (actor.kind !== "user" || !isDietStoreConfigured()) return "balance"
    const payload = await getDietProfile(actor.userToken)
    return payload.saved === true && isDietElementBucket(payload.elementBucket) ? payload.elementBucket : "balance"
  } catch {
    return "balance"
  }
}

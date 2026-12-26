import { dietPublicOrigin } from "./host"

export function dietQuickCheckinPath(token: string, onDietHost: boolean) {
  const path = onDietHost ? "/checkin/quick" : "/diet/checkin/quick"
  return `${path}?token=${encodeURIComponent(token)}`
}

export function dietQuickCheckinUrl(token: string, requestHost: string | null) {
  const origin = dietPublicOrigin()
  if (origin) return `${origin}${dietQuickCheckinPath(token, true)}`
  const host = requestHost?.split(":")[0]?.toLowerCase() ?? ""
  const onDietHost = host === "diet.localhost" || host.startsWith("diet.")
  return dietQuickCheckinPath(token, onDietHost)
}

export function dietOnDietHost(hostname: string) {
  return hostname === "diet.localhost" || hostname.startsWith("diet.")
}

export function dietHomeHref(hostname: string) {
  if (dietOnDietHost(hostname)) return "/"
  return "/diet"
}

export function dietTodayHref(hostname: string) {
  if (dietOnDietHost(hostname)) return "/today"
  return "/diet/today"
}

export function dietLoginHref(hostname: string) {
  return `/login?callbackUrl=${encodeURIComponent(dietHomeHref(hostname))}`
}

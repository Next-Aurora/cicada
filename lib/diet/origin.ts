import { dietPublicOrigin, mainSiteOrigin } from "./host"

export function isAllowedDietOrigin(request: Request) {
  const origin = request.headers.get("origin")?.trim() || ""
  const referer = request.headers.get("referer")?.trim() || ""
  const allowed = new Set<string>([
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://diet.localhost:3000",
    "https://www.cicadar.cn",
    "https://cicadar.cn",
    "https://diet.cicadar.cn",
  ])
  const dietOrigin = dietPublicOrigin()
  if (dietOrigin) allowed.add(dietOrigin)
  allowed.add(mainSiteOrigin())

  if (origin) return allowed.has(origin)
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin)
    } catch {
      return false
    }
  }
  return process.env.NODE_ENV !== "production"
}

import { isDietHostname } from "./host"

export const DIET_SKIN_HEADER = "x-cicada-diet-skin"
export const DIET_LIFE_HEADER = "x-cicada-diet-life"

export function isDietSkinPath(pathname: string, hostname: string) {
  if (pathname === "/diet" || pathname.startsWith("/diet/")) return true
  if (!isDietHostname(hostname)) return false
  if (pathname.startsWith("/login") || pathname.startsWith("/register") || pathname.startsWith("/api/")) return false
  return (
    pathname === "/" ||
    pathname.startsWith("/buddy") ||
    pathname.startsWith("/s/") ||
    pathname === "/s" ||
    pathname === "/today" ||
    pathname.startsWith("/today/") ||
    pathname.startsWith("/checkin")
  )
}

export function isDietLifePath(pathname: string, hostname: string) {
  if (pathname === "/diet") return true
  return isDietHostname(hostname) && pathname === "/"
}

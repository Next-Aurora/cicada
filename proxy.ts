import { NextRequest, NextResponse } from "next/server"

import { DIET_LIFE_HEADER, DIET_SKIN_HEADER, isDietLifePath, isDietSkinPath } from "@/lib/diet/skin"

function hostnameOf(hostHeader: string | null) {
  return hostHeader?.split(":")[0]?.trim().toLowerCase() ?? ""
}

function isDietHostname(hostname: string) {
  const configured = process.env.NEXT_PUBLIC_DIET_HOST?.trim().split(":")[0]?.toLowerCase() ?? ""
  if (configured && hostname === configured) return true
  return hostname === "diet.localhost"
}

function dietOrigin() {
  const host = process.env.NEXT_PUBLIC_DIET_HOST?.trim().split(":")[0] ?? ""
  if (!host) return ""
  if (host === "diet.localhost" || host.endsWith(".localhost")) return `http://${host}:3000`
  return `https://${host}`
}

function mainOrigin() {
  const authUrl = process.env.BETTER_AUTH_URL?.trim()
  if (authUrl) {
    try {
      return new URL(authUrl).origin
    } catch {
      // ignore invalid BETTER_AUTH_URL
    }
  }
  return "https://www.cicadar.cn"
}

function isPassthroughPath(pathname: string) {
  return (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.jpg" ||
    pathname === "/apple-icon.jpg"
  )
}

function requestHeadersWithSkin(request: NextRequest) {
  const headers = new Headers(request.headers)
  const hostname = hostnameOf(request.headers.get("host"))
  if (isDietSkinPath(request.nextUrl.pathname, hostname)) {
    headers.set(DIET_SKIN_HEADER, "1")
  } else {
    headers.delete(DIET_SKIN_HEADER)
  }
  if (isDietLifePath(request.nextUrl.pathname, hostname)) {
    headers.set(DIET_LIFE_HEADER, "1")
  } else {
    headers.delete(DIET_LIFE_HEADER)
  }
  return headers
}

function nextWithSkin(request: NextRequest) {
  return NextResponse.next({ request: { headers: requestHeadersWithSkin(request) } })
}

function rewriteWithSkin(request: NextRequest, url: URL) {
  return NextResponse.rewrite(url, { request: { headers: requestHeadersWithSkin(request) } })
}

export function proxy(request: NextRequest) {
  const hostname = hostnameOf(request.headers.get("host"))
  const { pathname } = request.nextUrl
  const dietHost = isDietHostname(hostname)
  const publicDietOrigin = dietOrigin()

  if (!dietHost && publicDietOrigin && (pathname === "/diet" || pathname.startsWith("/diet/"))) {
    const target = new URL(pathname === "/diet" ? "/" : pathname.replace(/^\/diet/, "") || "/", publicDietOrigin)
    target.search = request.nextUrl.search
    return NextResponse.redirect(target, 308)
  }

  if (!dietHost) return nextWithSkin(request)

  if (isPassthroughPath(pathname) || pathname === "/diet" || pathname.startsWith("/diet/")) {
    return nextWithSkin(request)
  }

  if (pathname === "/") {
    const url = request.nextUrl.clone()
    url.pathname = "/diet"
    return rewriteWithSkin(request, url)
  }

  if (pathname === "/today" || pathname.startsWith("/today/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return rewriteWithSkin(request, url)
  }

  if (pathname === "/checkin/quick" || pathname.startsWith("/checkin/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return rewriteWithSkin(request, url)
  }

  if (pathname === "/buddy" || pathname.startsWith("/buddy/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return rewriteWithSkin(request, url)
  }

  if (pathname === "/s" || pathname.startsWith("/s/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return rewriteWithSkin(request, url)
  }

  return NextResponse.redirect(new URL(pathname + request.nextUrl.search, mainOrigin()))
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}

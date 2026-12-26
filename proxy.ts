import { NextRequest, NextResponse } from "next/server"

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

  if (!dietHost) return NextResponse.next()

  if (isPassthroughPath(pathname) || pathname === "/diet" || pathname.startsWith("/diet/")) {
    return NextResponse.next()
  }

  if (pathname === "/") {
    const url = request.nextUrl.clone()
    url.pathname = "/diet"
    return NextResponse.rewrite(url)
  }

  if (pathname === "/checkin/quick" || pathname.startsWith("/checkin/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return NextResponse.rewrite(url)
  }

  if (pathname === "/buddy" || pathname.startsWith("/buddy/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return NextResponse.rewrite(url)
  }

  if (pathname === "/s" || pathname.startsWith("/s/")) {
    const url = request.nextUrl.clone()
    url.pathname = `/diet${pathname}`
    return NextResponse.rewrite(url)
  }

  return NextResponse.redirect(new URL(pathname + request.nextUrl.search, mainOrigin()))
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}

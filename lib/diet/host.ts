export function dietHostname() {
  return process.env.NEXT_PUBLIC_DIET_HOST?.trim().split(":")[0] || ""
}

export function hostnameOf(hostHeader: string | null) {
  return hostHeader?.split(":")[0]?.trim().toLowerCase() ?? ""
}

export function isDietHostname(hostname: string) {
  const configured = dietHostname().toLowerCase()
  if (configured && hostname === configured) return true
  return hostname === "diet.localhost"
}

export function dietPublicOrigin() {
  const host = dietHostname()
  if (!host) return ""
  if (host === "diet.localhost" || host.endsWith(".localhost")) {
    return `http://${host}:3000`
  }
  return `https://${host}`
}

export function dietEntryHref() {
  return dietPublicOrigin() || "/diet"
}

export function mainSiteOrigin() {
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

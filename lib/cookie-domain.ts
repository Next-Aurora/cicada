export function sharedCookieDomain() {
  const domain = process.env.AUTH_COOKIE_DOMAIN?.trim()
  return domain || undefined
}

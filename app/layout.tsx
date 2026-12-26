import type { Metadata, Viewport } from "next"
import { headers } from "next/headers"

import { LocaleProvider } from "@/components/locale-provider"
import { SiteChrome } from "@/components/site-chrome"
import { ThemeProvider } from "@/components/theme-provider"
import { getIdleTimeoutMs } from "@/lib/auth-idle"
import { DIET_LIFE_HEADER, DIET_SKIN_HEADER } from "@/lib/diet/skin"
import { dietSolarSeason } from "@/lib/diet/solar-skin"
import { resolveDietDate, resolveSolarTerm } from "@/lib/diet/time"
import { getLocale } from "@/lib/i18n/get-locale"
import { htmlLang } from "@/lib/i18n/locale"
import { messages } from "@/lib/i18n/messages"
import { cn } from "@/lib/utils"

import "styles/tailwind.css"
import "@/components/diet/diet-life-home.css"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const m = messages[locale]
  return {
    metadataBase: new URL("https://www.cicadar.cn"),
    title: {
      default: m.meta.siteTitle,
      template: m.meta.titleTemplate,
    },
    description: m.meta.siteDescription,
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const idleTimeoutMs = getIdleTimeoutMs()
  const requestHeaders = await headers()
  const dietSkin = requestHeaders.get(DIET_SKIN_HEADER) === "1"
  const dietLife = requestHeaders.get(DIET_LIFE_HEADER) === "1"
  const dietSeason = dietSkin ? dietSolarSeason(resolveSolarTerm(resolveDietDate())) : undefined

  return (
    <html
      lang={htmlLang(locale)}
      suppressHydrationWarning
      data-diet-skin={dietSkin ? "true" : undefined}
      data-diet-life={dietLife ? "true" : undefined}
      data-diet-season={dietSeason}
      className={cn("font-sans antialiased")}
    >
      <body>
        <ThemeProvider>
          <LocaleProvider locale={locale}>
            <SiteChrome idleTimeoutMs={idleTimeoutMs}>{children}</SiteChrome>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

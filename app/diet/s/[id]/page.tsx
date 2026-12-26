import type { Metadata } from "next"
import Link from "next/link"

import { DietReadingResult } from "@/components/diet/diet-reading-result"
import { getDietShareCard, isDietStoreConfigured } from "@/lib/diet/api"
import { dietPublicOrigin, mainSiteOrigin } from "@/lib/diet/host"
import { normalizeDietShareId, parseSharePayload } from "@/lib/diet/share"
import { isDietSceneTag } from "@/lib/diet/time"
import { getLocale } from "@/lib/i18n/get-locale"
import { messages } from "@/lib/i18n/messages"

type Props = { params: Promise<{ id: string }> }

function shareOrigin() {
  return dietPublicOrigin() || mainSiteOrigin()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const copy = messages[await getLocale()].diet
  const { id: raw } = await params
  const shareId = normalizeDietShareId(raw)
  if (!shareId || !isDietStoreConfigured()) {
    return { title: copy.shareHeadline }
  }

  try {
    const card = await getDietShareCard(shareId)
    const reading = card.ok ? parseSharePayload(card.payload.payload) : null
    if (!reading) return { title: copy.shareHeadline }
    const image = `${shareOrigin()}/api/diet/og?sid=${encodeURIComponent(shareId)}`
    return {
      title: reading.cardTitle,
      description: reading.energySummary,
      openGraph: {
        title: reading.cardTitle,
        description: reading.energySummary,
        type: "article",
        images: [image],
      },
      twitter: {
        card: "summary_large_image",
        title: reading.cardTitle,
        description: reading.energySummary,
        images: [image],
      },
    }
  } catch {
    return { title: copy.shareHeadline }
  }
}

export default async function DietSharePage({ params }: Props) {
  const copy = messages[await getLocale()].diet
  const { id: raw } = await params
  const shareId = normalizeDietShareId(raw)
  const sceneLabel: Record<string, string> = {
    daily_anchor: copy.sceneDaily,
    tea: copy.sceneTea,
    meal: copy.sceneMeal,
    rescue: copy.sceneRescue,
  }

  let error = copy.shareMissing
  let card: {
    sceneTag: string
    dateText: string
    solarTerm: string
    reading: NonNullable<ReturnType<typeof parseSharePayload>>
  } | null = null

  if (shareId && isDietStoreConfigured()) {
    try {
      const result = await getDietShareCard(shareId)
      if (result.status === 410) {
        error = copy.shareExpired
      } else if (result.ok) {
        const reading = parseSharePayload(result.payload.payload)
        if (reading) {
          card = {
            sceneTag: typeof result.payload.sceneTag === "string" ? result.payload.sceneTag : "",
            dateText: typeof result.payload.dateText === "string" ? result.payload.dateText : "",
            solarTerm: typeof result.payload.solarTerm === "string" ? result.payload.solarTerm : "",
            reading,
          }
        }
      }
    } catch {
      error = copy.shareError
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8 sm:px-8">
      <header className="animate-[fade-up_0.7s_ease-out_both] text-center">
        <p className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide">
          <span aria-hidden className="bg-primary size-1.5 rounded-full" />
          {copy.shareEyebrow}
        </p>
        <h1 className="font-heading text-foreground/80 mt-6 text-2xl leading-snug font-medium tracking-tight sm:text-3xl">
          {copy.shareHeadline}
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base">
          {copy.shareLead}
        </p>
      </header>

      {card ? (
        <DietReadingResult
          result={{
            date: card.dateText,
            sceneTag: isDietSceneTag(card.sceneTag) ? card.sceneTag : "daily_anchor",
            solarTerm: card.solarTerm,
            dayStem: "",
            source: "fallback",
            variantId: "",
            reading: card.reading,
          }}
          sceneLabel={sceneLabel[card.sceneTag] ?? card.sceneTag}
          copy={copy}
          showShare={false}
        />
      ) : (
        <p className="bg-destructive/10 text-destructive mt-8 rounded-xl px-4 py-3 text-sm">{error}</p>
      )}

      <p className="mt-8 text-center">
        <Link href="/diet" className="text-primary text-sm">
          {card ? copy.shareDrawOwn : copy.backToday}
        </Link>
      </p>
      <p className="text-muted-foreground mt-6 text-center text-xs leading-relaxed">{copy.disclaimer}</p>
    </main>
  )
}

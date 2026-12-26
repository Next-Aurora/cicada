"use client"

import { DietCheckinSeal, dietCheckinSealPadClass } from "@/components/diet/diet-checkin-seal"
import { DietShareCreate } from "@/components/diet/diet-share-create"
import { dietSolarCardClass, DietSolarLine, DietSolarMotif } from "@/components/diet/diet-solar-mark"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { dietReadingTags } from "@/lib/diet/reading-tags"
import type { DietTodayReading } from "@/lib/diet/types"

type DietCopy = {
  dayStem: string
  tagsTitle: string
  tagsRhythm: string
  tagsFit: string
  tagsWatch: string
  giftTitle: string
  watchTitle: string
  actionLabel: string
  finaleLabel: string
}

function TagGroup({ title, tags }: { title: string; tags: string[] }) {
  if (tags.length === 0) return null
  return (
    <div className="space-y-2">
      <p className="text-muted-foreground text-xs tracking-wide">{title}</p>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="border-primary/30 bg-primary/10 text-primary rounded-full border px-3 py-1 text-xs"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}

export function DietReadingResult({
  result,
  sceneLabel,
  copy,
  showShare = true,
  streakDays = 0,
}: {
  result: DietTodayReading
  sceneLabel: string
  copy: DietCopy
  showShare?: boolean
  streakDays?: number
}) {
  const tags = dietReadingTags(result)
  const meta = [result.date, result.solarTerm, result.dayStem ? `${copy.dayStem}${result.dayStem}` : "", sceneLabel]
    .filter(Boolean)
    .join(" · ")

  return (
    <article className="mt-8 space-y-4">
      <Card
        className={`bg-card ring-primary/20 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1 ${dietSolarCardClass(result.solarTerm)}`}
      >
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <DietSolarMotif />
        <DietCheckinSeal streakDays={streakDays} />
        <CardHeader className={`relative items-center gap-3 ${dietCheckinSealPadClass(streakDays)}`}>
          <p className="text-muted-foreground text-xs tracking-wide">{meta}</p>
          <CardTitle className="text-foreground text-2xl font-semibold">{result.reading.cardTitle}</CardTitle>
          <CardDescription className="text-foreground max-w-md text-sm leading-relaxed sm:text-base">
            {result.reading.energySummary}
          </CardDescription>
          <DietSolarLine term={result.solarTerm} />
        </CardHeader>
      </Card>

      <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader>
          <CardTitle className="text-lg font-medium">{copy.tagsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TagGroup title={copy.tagsRhythm} tags={tags.rhythm} />
          <TagGroup title={copy.tagsFit} tags={tags.fit} />
          <TagGroup title={copy.tagsWatch} tags={tags.watch} />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-foreground/80 text-lg font-medium">{copy.giftTitle}</h2>
        <ol className="grid gap-3">
          {result.reading.mealGuidance.map((line, index) => (
            <li key={line}>
              <Card className="bg-card ring-primary/20 border-0 shadow-md ring-1">
                <CardContent className="flex gap-3 py-1 text-sm leading-relaxed">
                  <span className="text-primary font-semibold">0{index + 1}</span>
                  <span>{line}</span>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader className="gap-2">
          <CardTitle className="text-lg font-medium">{copy.watchTitle}</CardTitle>
          <CardDescription className="text-muted-foreground text-xs">{copy.actionLabel}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{result.reading.antiBingeAction}</p>
        </CardContent>
      </Card>

      <Card className="bg-card ring-primary/25 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader className="items-center gap-3">
          <p className="text-primary text-xs tracking-wide">{copy.finaleLabel}</p>
          <CardTitle className="text-foreground max-w-md text-xl leading-relaxed font-medium">
            {result.reading.closingNote}
          </CardTitle>
        </CardHeader>
        {showShare ? (
          <CardContent>
            <DietShareCreate reading={result} />
          </CardContent>
        ) : null}
      </Card>
    </article>
  )
}

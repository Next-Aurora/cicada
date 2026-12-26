"use client"

import { dietSolarCardClass, DietSolarLine, DietSolarMotif } from "@/components/diet/diet-solar-mark"
import { useI18n } from "@/components/locale-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { DietBirthRecord } from "@/lib/diet/birth-store"
import { dietLifePathCard } from "@/lib/diet/life-path"
import { resolveDietDate, resolveSolarTerm } from "@/lib/diet/time"

function TagGroup({ title, tags }: { title: string; tags: string[] }) {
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

export function DietLifeCard({ birth }: { birth: DietBirthRecord }) {
  const { locale, m } = useI18n()
  const copy = m.diet
  const card = dietLifePathCard(birth.lifePath, locale)
  const solarTerm = resolveSolarTerm(resolveDietDate())

  return (
    <article className="mt-8 space-y-4">
      <Card
        className={`bg-card ring-primary/20 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1 ${dietSolarCardClass(solarTerm)}`}
      >
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <DietSolarMotif />
        <CardHeader className="relative items-center gap-3">
          <p className="text-muted-foreground text-xs tracking-wide">
            {copy.lifeNumberLabel} {birth.lifePath}
          </p>
          <p className="text-primary text-5xl leading-none font-semibold">{birth.lifePath}</p>
          <CardTitle className="text-foreground text-2xl font-semibold">{card.title}</CardTitle>
          <CardDescription className="text-foreground max-w-md text-sm leading-relaxed sm:text-base">
            {card.motto}
          </CardDescription>
          <DietSolarLine term={solarTerm} />
        </CardHeader>
      </Card>

      <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader>
          <CardTitle className="text-lg font-medium">{copy.lifeTagsTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <TagGroup title={copy.lifeCoreLabel} tags={card.tags} />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-foreground/80 text-lg font-medium">{copy.lifeGiftTitle}</h2>
        <ol className="grid gap-3">
          {card.gifts.map((line, index) => (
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
        <CardHeader>
          <CardTitle className="text-lg font-medium">{copy.lifeWatchTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {card.watch.map((line) => (
            <p key={line} className="text-sm leading-relaxed">
              {line}
            </p>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-card ring-primary/25 relative overflow-hidden border-0 py-8 text-center shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader className="items-center gap-3">
          <p className="text-primary text-xs tracking-wide">{copy.finaleLabel}</p>
          <CardTitle className="text-foreground max-w-md text-xl leading-relaxed font-medium">{card.closing}</CardTitle>
        </CardHeader>
      </Card>
    </article>
  )
}

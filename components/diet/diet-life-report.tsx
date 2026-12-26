"use client"

import "./diet-life-report.css"

import { useI18n } from "@/components/locale-provider"
import type { DietLifeReport } from "@/lib/diet/life-report"

function TagGroup({ title, tags, tone }: { title: string; tags: string[]; tone: "gold" | "rose" | "blue" | "purple" }) {
  return (
    <div className="diet-life-group">
      <span className="diet-life-glabel">{title}</span>
      <div className="diet-life-tags">
        {tags.map((tag) => (
          <span key={tag} className={`diet-life-pill ${tone}`}>
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}

function quotedMotto(motto: string) {
  const text = motto.trim()
  if ((text.startsWith("“") && text.endsWith("”")) || (text.startsWith('"') && text.endsWith('"'))) return text
  return `“${text}”`
}

export function DietLifeReportView({ lifePath, report }: { lifePath: number; report: DietLifeReport }) {
  const { m } = useI18n()
  const copy = m.diet

  return (
    <article className="diet-life-page">
      <section className="diet-life-idcard">
        <p className="diet-life-kicker">{copy.lifeKicker}</p>
        <div className="diet-life-mark">{lifePath}</div>
        <h2>{report.title}</h2>
        <p className="diet-life-type">{report.typeLine}</p>
        <div className="diet-life-divider" />
        <p className="diet-life-motto">{quotedMotto(report.motto)}</p>
        <div className="diet-life-divider" />
        <p className="diet-life-frame">
          {copy.lifeNumberLabel} {lifePath} · {report.frameNote}
        </p>
      </section>

      <section className="diet-life-card">
        <h3>{copy.lifeTagsTitle}</h3>
        <TagGroup title={copy.lifeTagCore} tags={report.tags.core} tone="gold" />
        <TagGroup title={copy.lifeTagGrowth} tags={report.tags.growth} tone="rose" />
        <TagGroup title={copy.lifeTagInner} tags={report.tags.inner} tone="blue" />
        <TagGroup title={copy.lifeTagEnv} tags={report.tags.env} tone="purple" />
      </section>

      <section className="diet-life-card diet-life-big">
        <div className="diet-life-chead">
          <span className="diet-life-badge">{copy.lifeBadgeCore}</span>
          <h3>{copy.lifeCoreTitle}</h3>
        </div>
        {report.core.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>

      <section className="diet-life-card diet-life-big">
        <div className="diet-life-chead">
          <span className="diet-life-badge">{copy.lifeBadgeGift}</span>
          <h3>{copy.lifeGiftTitle}</h3>
        </div>
        <p className="diet-life-sub">{report.gift.sub}</p>
        {report.gift.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>

      <section className="diet-life-card diet-life-big rose">
        <div className="diet-life-chead">
          <span className="diet-life-badge">{copy.lifeBadgeWatch}</span>
          <h3>{copy.lifeWatchTitle}</h3>
        </div>
        <p className="diet-life-sub">{report.watch.sub}</p>
        {report.watch.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <div className="diet-life-mini">
          {report.watch.adjusts.map((line) => (
            <article key={line} className="rose">
              <strong>{copy.lifeAdjustTitle}</strong>
              <p>{line}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="diet-life-card diet-life-big blue">
        <div className="diet-life-chead">
          <span className="diet-life-badge">{copy.lifeBadgeInner}</span>
          <h3>{copy.lifeInnerTitle}</h3>
        </div>
        <p className="diet-life-sub">{report.inner.sub}</p>
        {report.inner.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>

      <section className="diet-life-card diet-life-big purple">
        <div className="diet-life-chead">
          <span className="diet-life-badge">{copy.lifeBadgeEnv}</span>
          <h3>{copy.lifeEnvTitle}</h3>
        </div>
        <div className="diet-life-mini">
          <article className="purple">
            <strong>{copy.lifeEnvFit}</strong>
            <p>{report.env.fit}</p>
          </article>
          <article className="rose">
            <strong>{copy.lifeEnvUnfit}</strong>
            <p>{report.env.unfit}</p>
          </article>
        </div>
      </section>

      <section className="diet-life-finale">
        <p className="diet-life-kicker">{copy.finaleLabel}</p>
        <p>{report.closing}</p>
      </section>
    </article>
  )
}

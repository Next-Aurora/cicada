import { ImageResponse } from "next/og"

import { getDietShareCard, hitDietRateLimit, isDietStoreConfigured } from "@/lib/diet/api"
import { dietFlags } from "@/lib/diet/flags"
import { loadDietOgFont } from "@/lib/diet/og-font"
import { dietReadingTags } from "@/lib/diet/reading-tags"
import { clientIp, hashDietRateKey, normalizeDietShareId, parseSharePayload } from "@/lib/diet/share"
import { isDietSceneTag, isDietSolarTerm } from "@/lib/diet/time"
import { messages } from "@/lib/i18n/messages"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const WIDTH = 1200
const HEIGHT = 630

export async function GET(request: Request) {
  if (!dietFlags.moduleEnabled) {
    return Response.json({ ok: false, message: "分享功能暂未开放。" }, { status: 503 })
  }
  if (!isDietStoreConfigured()) {
    return Response.json({ ok: false, message: "分享服务未配置。" }, { status: 503 })
  }

  const sid = normalizeDietShareId(new URL(request.url).searchParams.get("sid") ?? "")
  if (!sid) {
    return Response.json({ ok: false, message: "分享短码无效。" }, { status: 404 })
  }

  try {
    const limited = await hitDietRateLimit({
      bucketKey: hashDietRateKey("og", clientIp(request)),
      limit: 30,
      windowSeconds: 60,
    })
    if (!limited.ok) {
      const retryAfter = typeof limited.payload.retryAfterSec === "number" ? limited.payload.retryAfterSec : 60
      return Response.json(
        { ok: false, message: "海报生成太频繁，请稍后再试。" },
        { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } }
      )
    }

    const card = await getDietShareCard(sid)
    if (!card.ok) {
      return Response.json(
        { ok: false, message: typeof card.payload.message === "string" ? card.payload.message : "这张分享签不存在。" },
        { status: card.status }
      )
    }

    const reading = parseSharePayload(card.payload.payload)
    if (!reading) {
      return Response.json({ ok: false, message: "这张分享签无法展示。" }, { status: 404 })
    }

    const font = await loadDietOgFont()
    const sceneTag = typeof card.payload.sceneTag === "string" ? card.payload.sceneTag : ""
    const dateText = typeof card.payload.dateText === "string" ? card.payload.dateText : ""
    const solarTerm = typeof card.payload.solarTerm === "string" ? card.payload.solarTerm : ""
    const sceneLabel =
      sceneTag === "tea" ? "午茶" : sceneTag === "meal" ? "正餐" : sceneTag === "rescue" ? "救场" : "今日节奏"
    const tags = dietReadingTags({
      date: dateText,
      sceneTag: isDietSceneTag(sceneTag) ? sceneTag : "daily_anchor",
      solarTerm,
      dayStem: "",
      source: "fallback",
      variantId: "",
      reading,
    })
    const pills = [...tags.rhythm, ...tags.fit].slice(0, 4)
    const meta = [dateText, solarTerm, sceneLabel].filter(Boolean).join(" · ")
    const solarLine = isDietSolarTerm(solarTerm) ? messages.zh.diet.solarLines[solarTerm] : ""

    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "36px 44px",
          background: "#14110e",
          color: "#f3eadc",
          fontFamily: "DietOg",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            background: "#1d1914",
            borderRadius: 28,
            border: "1px solid rgba(212, 180, 131, 0.32)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              height: 8,
              width: "100%",
              background: "linear-gradient(90deg, #d4b483, #38bdf8)",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              justifyContent: "space-between",
              padding: "36px 48px 32px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 22, color: "#d4b483" }}>命途减肥</span>
              <span style={{ fontSize: 20, color: "#b7aa96" }}>cicadar</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
              <span style={{ fontSize: 22, color: "#b7aa96" }}>{meta}</span>
              {solarLine ? <span style={{ fontSize: 20, color: "#b7aa96", marginTop: 10 }}>{solarLine}</span> : null}
              <span style={{ fontSize: 52, fontWeight: 700, marginTop: 16, lineHeight: 1.2 }}>{reading.cardTitle}</span>
              <span style={{ fontSize: 26, lineHeight: 1.45, color: "#f3eadc", marginTop: 18, maxWidth: 920 }}>
                {reading.energySummary}
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 24 }}>
                {pills.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      display: "flex",
                      border: "1px solid rgba(212, 180, 131, 0.45)",
                      background: "rgba(212, 180, 131, 0.12)",
                      color: "#d4b483",
                      borderRadius: 999,
                      padding: "8px 16px",
                      fontSize: 20,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 24, color: "#f3eadc" }}>{reading.closingNote}</span>
              <span style={{ fontSize: 16, color: "#b7aa96" }}>
                仅提供日常饮食灵感与情绪陪伴，不构成医疗、诊断或营养处方建议。
              </span>
            </div>
          </div>
        </div>
      </div>,
      {
        width: WIDTH,
        height: HEIGHT,
        fonts: [{ name: "DietOg", data: font, weight: 400, style: "normal" }],
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    )
  } catch (error) {
    return Response.json(
      { ok: false, message: error instanceof Error ? error.message : "海报暂时不可用。" },
      { status: 503 }
    )
  }
}

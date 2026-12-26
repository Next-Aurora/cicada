import { ImageResponse } from "next/og"

import { getDietShareCard, hitDietRateLimit, isDietStoreConfigured } from "@/lib/diet/api"
import { dietFlags } from "@/lib/diet/flags"
import { loadDietOgFont } from "@/lib/diet/og-font"
import { clientIp, hashDietRateKey, normalizeDietShareId, parseSharePayload } from "@/lib/diet/share"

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

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 64px",
            background: "#f4fbfb",
            color: "#134e4a",
            fontFamily: "DietOg",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 22, color: "#0f766e" }}>命途减肥</span>
              <span style={{ fontSize: 20, color: "#5b7c7a", marginTop: 8 }}>
                {dateText} · {solarTerm} · {sceneLabel}
              </span>
            </div>
            <span style={{ fontSize: 20, color: "#0f766e" }}>cicadar</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <span style={{ fontSize: 48, fontWeight: 700 }}>{reading.cardTitle}</span>
            <span style={{ fontSize: 28, lineHeight: 1.45, color: "#3f5f5d" }}>{reading.energySummary}</span>
            <span style={{ fontSize: 24, color: "#134e4a" }}>{reading.mealGuidance[0]}</span>
          </div>
          <span style={{ fontSize: 18, color: "#5b7c7a" }}>仅提供日常饮食灵感与情绪陪伴，不构成医疗、诊断或营养处方建议。</span>
        </div>
      ),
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

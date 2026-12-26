import { dietFlags, dietLlmBaseUrl, dietLlmModel, isDietLlmConfigured } from "./flags"
import type { DietLifePathNumber } from "./life-path"
import { clipDietLifeReport, type DietLifeReport, guardDietLifeReport } from "./life-report"
import type { DietPillars } from "./pillars"
import { DIET_SKILL_DIVINATION_BASICS } from "./skills/divination-basics"
import { DIET_SKILL_PERSON_FUSION } from "./skills/person-fusion-analysis"

type Locale = "zh" | "yue" | "en"

function extractJsonObject(text: string) {
  const trimmed = text.trim()
  if (!trimmed) return null
  try {
    return JSON.parse(trimmed) as unknown
  } catch {
    const start = trimmed.indexOf("{")
    const end = trimmed.lastIndexOf("}")
    if (start < 0 || end <= start) return null
    try {
      return JSON.parse(trimmed.slice(start, end + 1)) as unknown
    } catch {
      return null
    }
  }
}

function lifeLlmTimeoutMs() {
  return Math.max(dietFlags.llmTimeoutMs, 20000)
}

export async function generateLifeReportWithDeepSeek(input: {
  locale: Locale
  lifePath: DietLifePathNumber
  pillars: DietPillars
  draft: DietLifeReport
}): Promise<DietLifeReport | null> {
  if (!isDietLlmConfigured()) return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), lifeLlmTimeoutMs())

  try {
    const response = await fetch(`${dietLlmBaseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.DESTINY_DIET_LLM_API_KEY?.trim()}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: dietLlmModel(),
        temperature: 0.6,
        max_tokens: 2200,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              DIET_SKILL_DIVINATION_BASICS,
              DIET_SKILL_PERSON_FUSION,
              "你正在为命途减肥生成生命数字专页。页面可以出现“生命数字”这个产品名，但正文仍按去标签化要求，不写出其他体系名、术语、干支或牌名。",
              "只输出 json 对象，字段为 title、typeLine、motto、frameNote、tags.core、tags.growth、tags.inner、tags.env、core、gift.sub、gift.lines、watch.sub、watch.lines、watch.adjusts、inner.sub、inner.lines、env.fit、env.unfit、closing。",
              "不要输出 HTML、雷达图、分数或出生日期。不要诊断、不要承诺结果、不要羞辱身体。结论落到日常行为和饮食节奏，并保持框架性参考。",
              "tags 每组 3 到 5 个短标签。gift.lines 与 watch.lines 各至少 3 条。locale 决定输出语言。",
            ].join("\n\n"),
          },
          {
            role: "user",
            content: JSON.stringify({
              instruction:
                "根据底稿和内部线索生成生命数字专页 json。可改写措辞，但不要写入出生日期，也不要把内部干支线索写进对外文案。",
              locale: input.locale,
              lifePath: input.lifePath,
              timeKnown: input.pillars.timeKnown,
              innerPillars: {
                year: input.pillars.year,
                month: input.pillars.month,
                day: input.pillars.day,
                hour: input.pillars.hour,
                dayMaster: input.pillars.dayMaster,
              },
              draft: input.draft,
            }),
          },
        ],
      }),
    })

    if (!response.ok) return null
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const parsed = extractJsonObject(payload.choices?.[0]?.message?.content ?? "")
    if (!parsed || typeof parsed !== "object") return null
    return guardDietLifeReport(clipDietLifeReport(parsed as DietLifeReport))
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

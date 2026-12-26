import { isDietBuddyPayload, isReadingCompliancePayload } from "./compliance"
import { dietFlags, dietLlmBaseUrl, dietLlmModel, isDietLlmConfigured } from "./flags"
import type {
  DietBuddyMood,
  DietBuddyPayload,
  DietBuddyScene,
  DietCheckinMemory,
  DietSceneTag,
  ReadingCompliancePayload,
} from "./types"

interface RewriteContext {
  date: string
  sceneTag: DietSceneTag
  solarTerm: string
  dayStem: string
  elementBucket: string
  note: string
  draft: ReadingCompliancePayload
  checkinMemory?: DietCheckinMemory | null
}

interface BuddyRewriteContext {
  sceneTag: DietBuddyScene
  hostBucket: string
  birthMonth: number
  moodTag: DietBuddyMood
  draft: DietBuddyPayload
}

const SCENE_LABEL: Record<DietSceneTag, string> = {
  daily_anchor: "今日节奏",
  tea: "午茶",
  meal: "正餐",
  rescue: "救场",
}

const BUDDY_SCENE_LABEL: Record<DietBuddyScene, string> = {
  hotpot: "火锅",
  milk_tea: "奶茶",
  bbq: "烧烤",
  light_meal: "轻食",
}

const BUDDY_MOOD_LABEL: Record<DietBuddyMood, string> = {
  after_work: "下班后",
  hungry: "有点饿",
  social: "想热闹",
  calm: "想轻松",
}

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

export async function rewriteReadingWithDeepSeek(context: RewriteContext): Promise<ReadingCompliancePayload | null> {
  if (!isDietLlmConfigured()) return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), dietFlags.llmTimeoutMs)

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
        temperature: 0.7,
        max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "你是饮食节奏陪伴助手。只输出 json 对象，字段为 cardTitle、energySummary、mealGuidance、antiBingeAction、closingNote。mealGuidance 必须是 3 条短句。语气温和，不诊断、不承诺掉秤、不羞辱身体、不鼓励极端节食。可按五行桶和近 7 日打卡摘要微调措辞，但不要写出出生日期、身份信息或具体打卡次数堆砌。",
          },
          {
            role: "user",
            content: JSON.stringify({
              instruction: "请根据底稿改写成更自然的今日食签 json，保持字段结构，可微调措辞但不要改变温和立场。",
              date: context.date,
              scene: SCENE_LABEL[context.sceneTag],
              solarTerm: context.solarTerm,
              dayStem: context.dayStem,
              elementBucket: context.elementBucket,
              note: context.note,
              checkinMemory: context.checkinMemory ?? null,
              draft: context.draft,
              example: context.draft,
            }),
          },
        ],
      }),
    })

    if (!response.ok) return null
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = payload.choices?.[0]?.message?.content ?? ""
    const parsed = extractJsonObject(content)
    if (!isReadingCompliancePayload(parsed)) return null
    const mealGuidance = parsed.mealGuidance
      .map((line) => line.trim().slice(0, 64))
      .filter(Boolean)
      .slice(0, 3)
    while (mealGuidance.length < 3) {
      mealGuidance.push(
        context.draft.mealGuidance[mealGuidance.length] ?? context.draft.mealGuidance[0] ?? "先停一下，喝几口温水。"
      )
    }
    return {
      cardTitle: parsed.cardTitle.trim().slice(0, 42),
      energySummary: parsed.energySummary.trim().slice(0, 130),
      mealGuidance,
      antiBingeAction: parsed.antiBingeAction.trim().slice(0, 90),
      closingNote: parsed.closingNote.trim().slice(0, 64),
    }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

function clipBuddyPayload(payload: DietBuddyPayload, draft: DietBuddyPayload): DietBuddyPayload {
  const clip = (value: string, max: number, fallback: string) => {
    const text = value.trim().slice(0, max)
    return text || fallback
  }
  return {
    sessionTitle: clip(payload.sessionTitle, 42, draft.sessionTitle),
    roles: {
      host: {
        label: clip(payload.roles.host.label, 16, draft.roles.host.label),
        duty: clip(payload.roles.host.duty, 40, draft.roles.host.duty),
      },
      buddy: {
        label: clip(payload.roles.buddy.label, 16, draft.roles.buddy.label),
        duty: clip(payload.roles.buddy.duty, 40, draft.roles.buddy.duty),
      },
    },
    sharedPact: clip(payload.sharedPact, 64, draft.sharedPact),
    wagerHint: clip(payload.wagerHint, 64, draft.wagerHint),
    closingNote: clip(payload.closingNote, 48, draft.closingNote),
  }
}

export async function rewriteBuddyPayloadWithDeepSeek(context: BuddyRewriteContext): Promise<DietBuddyPayload | null> {
  if (!isDietLlmConfigured()) return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), dietFlags.llmTimeoutMs)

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
        temperature: 0.7,
        max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "你是饭局饮食节奏陪伴助手。只输出 json 对象，字段为 sessionTitle、roles.host.label、roles.host.duty、roles.buddy.label、roles.buddy.duty、sharedPact、wagerHint、closingNote。语气温和，不诊断、不承诺掉秤、不羞辱身体。不要提及出生日期、账号或邀请码。",
          },
          {
            role: "user",
            content: JSON.stringify({
              instruction:
                "请根据底稿改写成更自然的合盘分工 json，保持字段结构，可结合场景、发起方五行桶、搭子月份和心情微调措辞。",
              scene: BUDDY_SCENE_LABEL[context.sceneTag],
              hostBucket: context.hostBucket,
              birthMonth: context.birthMonth,
              mood: BUDDY_MOOD_LABEL[context.moodTag],
              draft: context.draft,
              example: context.draft,
            }),
          },
        ],
      }),
    })

    if (!response.ok) return null
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = payload.choices?.[0]?.message?.content ?? ""
    const parsed = extractJsonObject(content)
    if (!isDietBuddyPayload(parsed)) return null
    return clipBuddyPayload(parsed, context.draft)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

import { dietLifePathCard, type DietLifePathNumber } from "./life-path"
import type { DietLifeReport } from "./life-report"

type Locale = "zh" | "yue" | "en"

const FRAME: Record<Locale, { missing: string; known: string }> = {
  zh: { missing: "时辰未填 · 框架性参考", known: "已纳入时辰 · 框架性参考" },
  yue: { missing: "时辰未填 · 框架性参考", known: "已纳入时辰 · 框架性参考" },
  en: { missing: "Birth time missing · framework only", known: "Birth time included · framework only" },
}

const EXTRA: Record<
  Locale,
  {
    typeJoin: string
    growth: [string, string, string]
    inner: [string, string, string]
    env: [string, string, string]
    core: (title: string, motto: string) => [string, string]
    giftSub: string
    giftThird: string
    watchSub: string
    watchThird: string
    adjusts: [string, string]
    innerSub: string
    innerLines: (title: string) => [string, string]
    fit: string
    unfit: string
  }
> = {
  zh: {
    typeJoin: " · ",
    growth: ["先停一下", "留个边界", "别一次做满"],
    inner: ["先看信号", "需要缓冲", "节奏可调"],
    env: ["节奏清楚", "允许停顿", "少被催促"],
    core: (title, motto) => [
      `${title}的主轴，是把日常选择收回到自己能完成的一步。`,
      `${motto}这不是定论，只是方便对照今天怎么过。`,
    ],
    giftSub: "你比较容易走稳的地方，落在具体动作上。",
    giftThird: "把今天能完成的一件小事做完，再决定要不要加码。",
    watchSub: "这些不是缺点，是力气用过头时容易出现的转弯。",
    watchThird: "一旦节奏乱了，先回到眼前这一步，不必把整天一起否定。",
    adjusts: ["先停十秒，再决定下一步。", "把选择收成一件此刻能做完的事。"],
    innerSub: "外面的节奏和里面的感受，有时会同时出现。",
    innerLines: (title) => [
      `${title}常常一边想往前走，一边又需要一点确认。`,
      "两股力量同时在时，先照顾眼前的身体信号，再处理气氛。",
    ],
    fit: "节奏清楚、允许停顿、能按自己速度完成的日常。",
    unfit: "被催着加码、边界模糊、把一次例外扩成整天的场合。",
  },
  yue: {
    typeJoin: " · ",
    growth: ["先停一停", "留条边界", "唔好一次做满"],
    inner: ["先睇信号", "需要缓冲", "节奏可调"],
    env: ["节奏清楚", "允许停顿", "少被催促"],
    core: (title, motto) => [
      `${title}嘅主轴，系将日常选择收返自己做得到嗰一步。`,
      `${motto}呢个唔系定论，只系方便对照今日点过。`,
    ],
    giftSub: "你比较容易行稳嘅地方，落喺具体动作度。",
    giftThird: "将今日做得到嘅一件小事做完，再决定使唔使加码。",
    watchSub: "呢啲唔系缺点，系力气用过龙时容易出现嘅转弯。",
    watchThird: "一旦节奏乱咗，先返去眼前呢一步，唔使成日一齐否定。",
    adjusts: ["先停十秒，再决定下一步。", "将选择收成一件而家做得完嘅事。"],
    innerSub: "出面嘅节奏同入面嘅感受，有时会一齐出现。",
    innerLines: (title) => [
      `${title}成日一边想向前行，一边又需要一点确认。`,
      "两股力量同时喺度时，先照顾眼前身体信号，再处理气氛。",
    ],
    fit: "节奏清楚、允许停顿、可以按自己速度完成嘅日常。",
    unfit: "被催住加码、边界模糊、将一次例外扩成成日嘅场合。",
  },
  en: {
    typeJoin: " · ",
    growth: ["Pause first", "Keep an edge", "Don't fill it all"],
    inner: ["Read the signal", "Needs a buffer", "Pace can shift"],
    env: ["Clear rhythm", "Pause allowed", "Less rushing"],
    core: (title, motto) => [
      `${title} works best when a daily choice shrinks to one finishable step.`,
      `${motto} This is a framework for today, not a verdict.`,
    ],
    giftSub: "The steadier path shows up in small, concrete moves.",
    giftThird: "Finish one small thing today before deciding to add more.",
    watchSub: "These are not flaws. They appear when the same strength runs long.",
    watchThird: "If the rhythm slips, return to this step. One miss is not the whole day.",
    adjusts: ["Wait ten seconds, then choose the next move.", "Turn the choice into one thing you can finish now."],
    innerSub: "The outer pace and the inner signal sometimes arrive together.",
    innerLines: (title) => [
      `${title} often wants to move and still needs a moment to confirm.`,
      "When both pulls are present, read the body first, then the room.",
    ],
    fit: "A clear rhythm, room to pause, and a pace you can actually keep.",
    unfit: "Being rushed to add more, blurry edges, or turning one exception into the whole day.",
  },
}

function takeTags(base: string[], extras: string[]) {
  const next = [...base]
  for (const extra of extras) {
    if (next.length >= 3) break
    if (!next.includes(extra)) next.push(extra)
  }
  return next.slice(0, 5)
}

function takeLines(base: string[], extra: string) {
  const next = [...base]
  if (next.length < 3) next.push(extra)
  return next.slice(0, 5)
}

export function dietLifeReportFallback(number: DietLifePathNumber, locale: Locale, timeKnown: boolean): DietLifeReport {
  const card = dietLifePathCard(number, locale)
  const extra = EXTRA[locale]
  return {
    title: card.title,
    typeLine: card.tags.join(extra.typeJoin),
    motto: card.motto,
    frameNote: timeKnown ? FRAME[locale].known : FRAME[locale].missing,
    tags: {
      core: takeTags(card.tags, extra.growth),
      growth: extra.growth,
      inner: extra.inner,
      env: extra.env,
    },
    core: extra.core(card.title, card.motto),
    gift: {
      sub: extra.giftSub,
      lines: takeLines(card.gifts, extra.giftThird),
    },
    watch: {
      sub: extra.watchSub,
      lines: takeLines(card.watch, extra.watchThird),
      adjusts: extra.adjusts,
    },
    inner: {
      sub: extra.innerSub,
      lines: extra.innerLines(card.title),
    },
    env: {
      fit: extra.fit,
      unfit: extra.unfit,
    },
    closing: card.closing,
  }
}

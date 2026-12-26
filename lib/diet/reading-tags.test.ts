import { describe, expect, it } from "vitest"

import { dietReadingTags } from "./reading-tags"
import type { DietTodayReading } from "./types"

const sample: DietTodayReading = {
  date: "2026-12-26",
  sceneTag: "tea",
  solarTerm: "冬至",
  dayStem: "甲",
  source: "fallback",
  variantId: "fb_tea_01",
  reading: {
    cardTitle: "节制 · 茶歇减负签",
    energySummary: "想喝点有味道的也可以，关键是少叠加、慢慢喝。",
    mealGuidance: [
      "先确认是渴还是饿，渴就先温水，饿再配一小份点心",
      "奶盖、奶霜一类可选可不选，先保留茶本身的香气",
      "喝完后漱一口温水，给口腔一个结束信号",
    ],
    antiBingeAction: "设定 10 分钟茶歇计时，到点把杯子收走。",
    closingNote: "茶歇是休息，不是把下午过成第二顿正餐。",
  },
}

describe("dietReadingTags", () => {
  it("builds short tags from scene and existing reading lines", () => {
    expect(dietReadingTags(sample)).toEqual({
      rhythm: ["冬至", "甲"],
      fit: ["先确认是渴还是饿", "奶盖", "喝完后漱一口温水"],
      watch: ["设定 10 分钟茶歇计时"],
    })
  })
})

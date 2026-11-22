import { beforeEach, describe, expect, it } from "vitest"

import { FIT_STORAGE_KEY, readFitData, writeFitData } from "./store"

const sample = {
  version: 1,
  data: {
    templates: [
      {
        id: "template_1",
        name: "深蹲训练",
        description: "",
        items: [
          {
            id: "item_1",
            exerciseId: "squat",
            sets: 3,
            targetReps: 12,
            restSeconds: 60,
            aiEnabled: true,
          },
        ],
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    schedules: [],
    sessions: [],
    settings: {
      voiceEnabled: false,
      voiceRate: 1,
      mirror: true,
      showSkeleton: true,
      lastDeviceId: "",
    },
  },
}

describe("fitness store", () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it("reads a saved template back", () => {
    window.localStorage.setItem(FIT_STORAGE_KEY, JSON.stringify(sample))
    const data = readFitData()
    expect(data.templates).toHaveLength(1)
    expect(data.templates[0]?.name).toBe("深蹲训练")
  })

  it("writes data in a shape that can be read back", () => {
    writeFitData(sample.data)
    const data = readFitData()
    expect(data.templates).toHaveLength(1)
  })
})

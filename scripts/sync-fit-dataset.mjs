#!/usr/bin/env node
/**
 * 拉取并裁剪 exercises-dataset（MIT 部分），生成 data/fit/exercises.json。
 *
 * 只保留站内需要的字段与 zh/en 两种语言；Gym visual 的图片与 GIF 不下载、
 * 不入库（见 data/fit/README.md）。默认按固定 commit 拉取，保证可复现。
 *
 * 用法：
 *   node scripts/sync-fit-dataset.mjs
 *   node scripts/sync-fit-dataset.mjs --input path/to/exercises.json
 */

import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

const DATASET_REPOSITORY = "https://github.com/hasaneyldrm/exercises-dataset"
const DATASET_COMMIT = "7455efae41b330c265e7cd4b78dfa848e7ce5ebd"
const DATASET_URL = `https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/${DATASET_COMMIT}/data/exercises.json`
const EXPECTED_COUNT = 1324

const root = path.resolve(import.meta.dirname, "..")
const outDir = path.join(root, "data", "fit")
const outFile = path.join(outDir, "exercises.json")
const sourceFile = path.join(outDir, "SOURCE.json")

const inputIndex = process.argv.indexOf("--input")
const inputPath = inputIndex === -1 ? undefined : process.argv[inputIndex + 1]

let rawText
if (inputPath) {
  rawText = await readFile(path.resolve(inputPath), "utf8")
} else {
  console.log(`[fit-dataset] downloading ${DATASET_URL}`)
  const response = await fetch(DATASET_URL)
  if (!response.ok) {
    throw new Error(`下载失败：HTTP ${response.status} ${response.statusText}`)
  }
  rawText = await response.text()
}

const raw = JSON.parse(rawText)
if (!Array.isArray(raw) || raw.length !== EXPECTED_COUNT) {
  throw new Error(`数据集条数异常：期望 ${EXPECTED_COUNT}，实际 ${Array.isArray(raw) ? raw.length : "不是数组"}`)
}

function stepsOf(record, language) {
  const steps = record.instruction_steps?.[language]
  if (Array.isArray(steps) && steps.length > 0) return steps.map((step) => String(step).trim()).filter(Boolean)

  // 少数记录可能没有 instruction_steps，退化到按句号切分说明。
  const text = record.instructions?.[language]
  if (typeof text !== "string") return []
  return text
    .split(/(?<=[。.!?！？])\s*/)
    .map((step) => step.trim())
    .filter(Boolean)
}

const records = raw.map((record) => {
  const id = String(record.id)
  const name = String(record.name)
  const bodyPart = String(record.body_part)
  const equipment = String(record.equipment)
  const zhSteps = stepsOf(record, "zh")
  const enSteps = stepsOf(record, "en")

  if (!id || !name || !bodyPart || !equipment) {
    throw new Error(`记录缺少必要字段：${JSON.stringify({ id, name, bodyPart, equipment })}`)
  }
  if (zhSteps.length === 0) {
    throw new Error(`记录 ${id} 缺少中文步骤`)
  }

  return {
    id,
    name,
    bodyPart,
    equipment,
    target: String(record.target ?? ""),
    muscleGroup: String(record.muscle_group ?? ""),
    secondaryMuscles: Array.isArray(record.secondary_muscles)
      ? record.secondary_muscles.map(String).filter(Boolean)
      : [],
    steps: { zh: zhSteps, en: enSteps },
  }
})

await mkdir(outDir, { recursive: true })
await writeFile(outFile, `${JSON.stringify(records, null, 2)}\n`, "utf8")
await writeFile(
  sourceFile,
  `${JSON.stringify(
    {
      repository: DATASET_REPOSITORY,
      commit: DATASET_COMMIT,
      license: "MIT (exercise data and instruction text only; Gym visual media is NOT included)",
      count: records.length,
      fields: ["id", "name", "bodyPart", "equipment", "target", "muscleGroup", "secondaryMuscles", "steps.zh", "steps.en"],
    },
    null,
    2
  )}\n`,
  "utf8"
)

console.log(`[fit-dataset] wrote ${records.length} records to ${path.relative(root, outFile)}`)

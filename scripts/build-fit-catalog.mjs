#!/usr/bin/env node
/**
 * 由 data/fit/exercises.json 生成站点使用的只读动作目录：
 *
 *   lib/fit/catalog/index.json  列表、筛选、模板选择需要的轻量字段（约 300KB）
 *   lib/fit/catalog/steps.json  详情页按需加载的中英文分步说明
 *   lib/fit/catalog/meta.json   数据源版本与条数
 *
 * 目录是构建期生成的内容包，不进数据库、不经过 API。手写的 5 个动作在
 * lib/fit/curated.ts 里，运行时与目录合并；本脚本只生成数据集部分。
 */

import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const sourceFile = path.join(root, "data", "fit", "exercises.json")
const sourceMetaFile = path.join(root, "data", "fit", "SOURCE.json")
const outDir = path.join(root, "lib", "fit", "catalog")
const indexPath = path.join(outDir, "index.json")
const stepsPath = path.join(outDir, "steps.json")
const metaPath = path.join(outDir, "meta.json")
const namesPath = path.join(outDir, "names.zh.json")

const raw = JSON.parse(await readFile(sourceFile, "utf8"))
const sourceMeta = JSON.parse(await readFile(sourceMetaFile, "utf8"))

if (!Array.isArray(raw) || raw.length !== sourceMeta.count) {
  throw new Error(`动作数据集条数与 SOURCE.json 不一致：${Array.isArray(raw) ? raw.length : "不是数组"}`)
}

let namesZh = {}
try {
  namesZh = JSON.parse(await readFile(namesPath, "utf8"))
} catch {
  namesZh = {}
}

let mediaMap = {}
try {
  mediaMap = JSON.parse(await readFile(path.join(root, "data", "fit", "media.json"), "utf8"))
} catch {
  mediaMap = {}
}

const UPPER_BODY = new Set(["upper-arms", "lower-arms", "back", "chest", "shoulders", "neck"])
const LOWER_BODY = new Set(["upper-legs", "lower-legs"])
const BODY_PARTS = new Set([...UPPER_BODY, ...LOWER_BODY, "waist", "cardio"])
const TIMED_NAME = /\b(plank|hold|wall sit|dead hang|isometric)\b/i
const MANUAL_NOTE = "训练时用下方按钮手动记录次数，暂不支持自动识别。"

// 只按动作名做保守分类；不确定的动作留空，由 UI 显示“示范画面制作中”。
const PATTERN_RULES = [
  [/\bplank\b/i, "plank"],
  [/\b(lunge|split squat|bulgarian)\b/i, "lunge"],
  [/\b(squat|wall sit|step[- ]?up|hack squat)\b/i, "squat"],
  [/\b(deadlift|hip thrust|good morning|glute bridge|kettlebell swing|romanian)\b/i, "hinge"],
  [/\b(pull[- ]?up|chin[- ]?up|pulldown|pull down|row|face pull)\b/i, "pull"],
  [/\b(bench press|push[- ]?up|press[- ]?up|dip|chest press|floor press)\b/i, "push"],
  [/\bcurl\b/i, "curl"],
  [/\b(lateral raise|front raise|shoulder press|overhead press|military press|arnold press|fly|flye)\b/i, "arms"],
  [/\b(jumping jack|burpee|mountain climber|jump rope|high knee|skipping)\b/i, "cardio"],
]

function classifyPattern(name) {
  // 腿弯举是膝屈，不是二头弯举；宁可留空也不要给错示范。
  if (/\bleg curl\b/i.test(name)) return undefined
  for (const [pattern, value] of PATTERN_RULES) {
    if (pattern.test(name)) return value
  }
  return undefined
}

/** 上游有 4 条记录把 “45°” 写成了 “45в°”，展示与 slug 前先修掉。 */
function cleanName(value) {
  return value.replace(/(\d)в°/g, "$1°").replace(/\s+/g, " ").trim()
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
}

/** 数据集里的动作名都是小写；展示时统一成标题式，保留 EZ/BOSU 这类缩写。 */
function titleCase(value) {
  return value
    .replace(/\b([a-z])([a-z'’]*)/g, (_, first, rest) => first.toUpperCase() + rest)
    .replace(/\b(ez|bosu|skierg)\b/gi, (match) => ({ ez: "EZ", bosu: "BOSU", skierg: "SkiErg" })[match.toLowerCase()] ?? match)
}

function categoryOf(bodyPart) {
  if (bodyPart === "waist") return "core"
  if (bodyPart === "cardio") return "full-body"
  if (UPPER_BODY.has(bodyPart)) return "upper-body"
  if (LOWER_BODY.has(bodyPart)) return "lower-body"
  return "full-body"
}

const seen = new Set()
const index = []
const steps = {}

for (const record of raw) {
  const bodyPart = record.bodyPart.replace(/\s+/g, "-")
  if (!BODY_PARTS.has(bodyPart)) {
    throw new Error(`未知身体部位：${record.bodyPart}（${record.id}）`)
  }

  const displayName = cleanName(record.name)
  const slug = slugify(displayName) || "exercise"
  const englishName = titleCase(displayName)
  const id = `${record.id}-${slug}`
  if (seen.has(id)) throw new Error(`动作 key 重复：${id}`)
  seen.add(id)

  const timed = TIMED_NAME.test(record.name)
  const pattern = classifyPattern(displayName)
  const media = mediaMap[record.id]
  if (media && typeof media.animation !== "string") {
    throw new Error(`动作 ${record.id} 的 media.animation 必须是 URL 或 /public 路径`)
  }
  const zhSteps = record.steps?.zh ?? []
  const enSteps = record.steps?.en ?? []
  if (zhSteps.length === 0) throw new Error(`动作 ${record.id} 缺少中文步骤`)

  index.push({
    id,
    datasetId: record.id,
    name: namesZh[record.id] || englishName,
    englishName,
    category: categoryOf(bodyPart),
    bodyPart,
    ...(pattern ? { pattern } : {}),
    ...(media ? { media } : {}),
    equipment: [record.equipment.replace(/\s+/g, "-")],
    target: record.target,
    muscleGroup: record.muscleGroup,
    secondaryMuscles: record.secondaryMuscles,
    unit: timed ? "seconds" : "reps",
    view: "side-or-front",
    aiStatus: "manual",
    aiNote: MANUAL_NOTE,
    defaultSets: 3,
    ...(timed ? { defaultDuration: 30 } : { defaultReps: 10 }),
    restSeconds: 60,
  })

  steps[id] = { zh: zhSteps, en: enSteps }
}

index.sort((left, right) => left.datasetId.localeCompare(right.datasetId))

await mkdir(outDir, { recursive: true })
// 目录是构建产物，不做人类可读排版；紧凑输出可显著减小客户端包体。
await writeFile(indexPath, `${JSON.stringify(index)}\n`, "utf8")
await writeFile(stepsPath, `${JSON.stringify(steps)}\n`, "utf8")
await writeFile(
  metaPath,
  `${JSON.stringify(
    {
      count: index.length,
      datasetRepository: sourceMeta.repository,
      datasetCommit: sourceMeta.commit,
      note: "Gym visual 的图片与 GIF 未包含在此目录中；media 字段留待自产素材接入。",
    },
    null,
    2
  )}\n`,
  "utf8"
)

const byPart = index.reduce((accumulator, exercise) => {
  accumulator[exercise.bodyPart] = (accumulator[exercise.bodyPart] ?? 0) + 1
  return accumulator
}, {})

console.log(`[fit-catalog] wrote ${index.length} exercises`)
console.log(`[fit-catalog] body parts: ${JSON.stringify(byPart)}`)
console.log(`[fit-catalog] files: ${path.relative(root, indexPath)}, ${path.relative(root, stepsPath)}`)

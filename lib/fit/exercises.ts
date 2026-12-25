import catalog from "./catalog/index.json"
import meta from "./catalog/meta.json"
import { CURATED_EXERCISES } from "./curated"
import type {
  AiStatus,
  BodyPart,
  CameraView,
  Difficulty,
  Exercise,
  ExerciseCategory,
  ExerciseMedia,
  ExerciseUnit,
} from "./types"

/** 与 scripts/build-fit-catalog.mjs 生成的 index.json 对应。 */
type CatalogEntry = {
  id: string
  datasetId: string
  name: string
  englishName: string
  category: ExerciseCategory
  bodyPart: BodyPart
  equipment: string[]
  target: string
  muscleGroup: string
  secondaryMuscles: string[]
  unit: ExerciseUnit
  view: CameraView
  aiStatus: AiStatus
  aiNote: string
  defaultSets: number
  defaultReps?: number
  defaultDuration?: number
  restSeconds: number
  media?: ExerciseMedia
}

const ACCENTS: Record<BodyPart, string> = {
  chest: "from-amber-500/15 to-orange-400/10",
  back: "from-indigo-500/15 to-sky-400/10",
  shoulders: "from-violet-500/15 to-fuchsia-400/10",
  "upper-arms": "from-rose-500/15 to-pink-400/10",
  "lower-arms": "from-orange-500/15 to-amber-400/10",
  "upper-legs": "from-teal-500/15 to-cyan-400/10",
  "lower-legs": "from-emerald-500/15 to-lime-400/10",
  waist: "from-sky-500/15 to-indigo-400/10",
  cardio: "from-rose-500/15 to-orange-400/10",
  neck: "from-slate-500/15 to-gray-400/10",
}

const DATASET: Exercise[] = (catalog as unknown as CatalogEntry[]).map((entry) => ({
  ...entry,
  muscles: entry.target ? [entry.target] : [],
  summary: "",
  steps: [],
  errors: [],
  cues: [],
  metrics: [],
  accent: ACCENTS[entry.bodyPart],
  curated: false,
}))

export const EXERCISES: Exercise[] = [...CURATED_EXERCISES, ...DATASET]

const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  "lower-body": "下肢",
  core: "核心",
  "upper-body": "上肢",
  "full-body": "全身",
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "入门",
  intermediate: "进阶",
  advanced: "高阶",
}

const UNIT_LABELS: Record<ExerciseUnit, string> = {
  reps: "次",
  seconds: "秒",
}

const VIEW_LABELS: Record<CameraView, string> = {
  side: "侧面",
  front: "正面",
  "side-or-front": "侧面或正面",
}

const BODY_PART_LABELS: Record<BodyPart, string> = {
  "upper-arms": "上臂",
  "upper-legs": "大腿",
  back: "背部",
  waist: "腰腹",
  chest: "胸部",
  shoulders: "肩部",
  "lower-legs": "小腿",
  "lower-arms": "前臂",
  cardio: "有氧",
  neck: "颈部",
}

const EQUIPMENT_LABELS: Record<string, string> = {
  "body-weight": "徒手",
  dumbbell: "哑铃",
  cable: "绳索",
  barbell: "杠铃",
  "leverage-machine": "器械",
  band: "弹力带",
  "smith-machine": "史密斯机",
  kettlebell: "壶铃",
  weighted: "负重",
  "stability-ball": "健身球",
  "ez-barbell": "曲杆",
  assisted: "辅助",
  "sled-machine": "雪橇机",
  "medicine-ball": "药球",
  rope: "绳子",
  roller: "泡沫轴",
  "resistance-band": "阻力带",
  "bosu-ball": "波速球",
  "olympic-barbell": "奥杆",
  "wheel-roller": "健腹轮",
  hammer: "大锤",
  "elliptical-machine": "椭圆机",
  "stationary-bike": "动感单车",
  "stepmill-machine": "爬楼机",
  tire: "轮胎",
  "trap-bar": "六角杠",
  "upper-body-ergometer": "上肢功率车",
  "skierg-machine": "滑雪机",
}

const MUSCLE_LABELS: Record<string, string> = {
  abs: "腹直肌",
  pectorals: "胸大肌",
  biceps: "肱二头肌",
  glutes: "臀肌",
  delts: "三角肌",
  triceps: "肱三头肌",
  "upper back": "上背",
  lats: "背阔肌",
  calves: "小腿",
  quads: "股四头肌",
  forearms: "前臂",
  "cardiovascular system": "心肺",
  hamstrings: "腘绳肌",
  spine: "竖脊肌",
  traps: "斜方肌",
  adductors: "内收肌",
  "serratus anterior": "前锯肌",
  abductors: "外展肌",
  "levator scapulae": "肩胛提肌",
  shoulders: "肩部",
  quadriceps: "股四头肌",
  obliques: "腹斜肌",
  "hip flexors": "髋屈肌",
  chest: "胸部",
  trapezius: "斜方肌",
  deltoids: "三角肌",
  ankles: "踝部",
  core: "核心",
  "lower back": "下背",
  "rotator cuff": "肩袖",
  soleus: "比目鱼肌",
  "latissimus dorsi": "背阔肌",
  "middle back": "中背",
}

const BODY_PART_ORDER: BodyPart[] = [
  "chest",
  "back",
  "shoulders",
  "upper-arms",
  "lower-arms",
  "upper-legs",
  "lower-legs",
  "waist",
  "cardio",
  "neck",
]

export function listExercises() {
  return EXERCISES
}

export function getExercise(id: string | undefined): Exercise | undefined {
  if (!id) return undefined
  return EXERCISES.find((item) => item.id === id)
}

export function categoryLabel(category: ExerciseCategory) {
  return CATEGORY_LABELS[category]
}

export function difficultyLabel(difficulty: Difficulty) {
  return DIFFICULTY_LABELS[difficulty]
}

export function unitLabel(unit: ExerciseUnit) {
  return UNIT_LABELS[unit]
}

export function viewLabel(view: CameraView) {
  return VIEW_LABELS[view]
}

export function bodyPartLabel(bodyPart: BodyPart) {
  return BODY_PART_LABELS[bodyPart] ?? bodyPart
}

export function equipmentLabel(equipment: string) {
  return EQUIPMENT_LABELS[equipment] ?? equipment.replace(/-/g, " ")
}

export function muscleLabel(muscle: string) {
  return MUSCLE_LABELS[muscle.toLowerCase()] ?? muscle
}

export function exerciseSummary(exercise: Exercise) {
  if (exercise.summary) return exercise.summary
  const equipment = equipmentLabel(exercise.equipment[0] ?? "")
  const target = muscleLabel(exercise.target)
  return [equipment, target].filter(Boolean).join(" · ")
}

export function exerciseEquipmentLabel(exercise: Exercise) {
  return exercise.equipment.map(equipmentLabel).join(" / ")
}

export function defaultTarget(exercise: Exercise) {
  if (exercise.unit === "seconds") return exercise.defaultDuration ?? 30
  return exercise.defaultReps ?? 10
}

export type ExerciseFilter = {
  category?: ExerciseCategory | "all"
  bodyPart?: BodyPart | "all"
  equipment?: string | "all"
  query?: string
}

const HAYSTACK = new Map(
  EXERCISES.map((exercise) => {
    const parts = [
      exercise.name,
      exercise.englishName,
      exercise.target,
      muscleLabel(exercise.target),
      exercise.muscleGroup,
      muscleLabel(exercise.muscleGroup),
      ...exercise.secondaryMuscles,
      ...exercise.secondaryMuscles.map(muscleLabel),
      ...exercise.equipment,
      ...exercise.equipment.map(equipmentLabel),
      categoryLabel(exercise.category),
      bodyPartLabel(exercise.bodyPart),
    ]
    return [exercise.id, parts.join(" ").toLowerCase()] as const
  })
)

export function filterExercises(filter: ExerciseFilter) {
  const query = filter.query?.trim().toLowerCase() ?? ""
  return EXERCISES.filter((exercise) => {
    if (filter.category && filter.category !== "all" && exercise.category !== filter.category) return false
    if (filter.bodyPart && filter.bodyPart !== "all" && exercise.bodyPart !== filter.bodyPart) return false
    if (filter.equipment && filter.equipment !== "all" && !exercise.equipment.includes(filter.equipment)) return false
    if (!query) return true
    return (HAYSTACK.get(exercise.id) ?? "").includes(query)
  })
}

export type EquipmentOption = { value: string; label: string; count: number }

let equipmentCache: EquipmentOption[] | null = null

export function equipmentOptions(): EquipmentOption[] {
  if (equipmentCache) return equipmentCache
  const counts = new Map<string, number>()
  for (const exercise of EXERCISES) {
    for (const equipment of exercise.equipment) {
      counts.set(equipment, (counts.get(equipment) ?? 0) + 1)
    }
  }
  equipmentCache = Array.from(counts.entries())
    .map(([value, count]) => ({ value, label: equipmentLabel(value), count }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label, "zh-Hans-CN"))
  return equipmentCache
}

export type BodyPartOption = { value: BodyPart; label: string; count: number }

export function bodyPartOptions(): BodyPartOption[] {
  const counts = new Map<BodyPart, number>()
  for (const exercise of EXERCISES) {
    counts.set(exercise.bodyPart, (counts.get(exercise.bodyPart) ?? 0) + 1)
  }
  return BODY_PART_ORDER.filter((bodyPart) => (counts.get(bodyPart) ?? 0) > 0).map((bodyPart) => ({
    value: bodyPart,
    label: bodyPartLabel(bodyPart),
    count: counts.get(bodyPart) ?? 0,
  }))
}

export const CATALOG_META = meta as {
  count: number
  datasetRepository: string
  datasetCommit: string
  note: string
}

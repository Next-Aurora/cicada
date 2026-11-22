import type { CameraView, Difficulty, Exercise, ExerciseCategory, ExerciseUnit } from "./types"

export const EXERCISES: Exercise[] = [
  {
    id: "squat",
    name: "深蹲",
    englishName: "Squat",
    category: "lower-body",
    difficulty: "beginner",
    unit: "reps",
    view: "side",
    aiStatus: "supported",
    aiNote: "AI 计数已开放：建议侧面全身入镜，本地识别下蹲幅度与躯干前倾。",
    summary: "下肢基础动作。以髋膝协同下蹲，保持躯干稳定，再站起回到起始姿势。",
    muscles: ["股四头肌", "臀大肌", "腘绳肌", "核心"],
    equipment: ["徒手"],
    defaultSets: 3,
    defaultReps: 12,
    restSeconds: 60,
    steps: [
      "双脚与肩同宽站立，脚尖自然朝前或略外展。",
      "吸气，髋部向后下方坐，膝盖沿脚尖方向弯曲。",
      "下蹲到大腿接近与地面平行，保持脚跟稳定、躯干自然前倾。",
      "呼气，脚掌发力站起，回到起始位置并保持核心收紧。",
    ],
    errors: [
      { code: "squat-depth", name: "下蹲幅度不足", correction: "尝试再向下坐一点，让大腿接近与地面平行。" },
      { code: "squat-torso", name: "躯干过度前倾", correction: "收紧腹部，胸口保持打开，避免上半身过度前倾。" },
      { code: "squat-valgus", name: "膝盖内扣", correction: "让膝盖始终朝向脚尖方向，必要时减小下蹲幅度。" },
    ],
    cues: ["脚掌三点着地", "膝盖对准脚尖", "起身时先推地"],
    metrics: ["膝角幅度", "躯干前倾角", "动作节奏"],
    accent: "from-teal-500/15 to-cyan-400/10",
  },
  {
    id: "plank",
    name: "平板支撑",
    englishName: "Plank",
    category: "core",
    difficulty: "beginner",
    unit: "seconds",
    view: "side",
    aiStatus: "supported",
    aiNote: "AI 计时已开放：建议侧面全身入镜，识别肩-髋-踝连线与髋部下沉/抬高。",
    summary: "静态核心支撑动作。保持头、肩、髋、踝大致成一条直线，用稳定呼吸维持。",
    muscles: ["腹横肌", "腹直肌", "竖脊肌", "肩部稳定肌群"],
    equipment: ["瑜伽垫"],
    defaultSets: 3,
    defaultDuration: 30,
    restSeconds: 45,
    steps: [
      "俯卧，肘部位于肩膀正下方，前臂贴地。",
      "脚趾蹬地，收紧臀部和腹部，将身体抬起。",
      "保持肩、髋、踝大致在一条直线上，颈部自然延伸。",
      "均匀呼吸，在姿势稳定时累计有效保持时间。",
    ],
    errors: [
      { code: "plank-sag", name: "髋部下沉", correction: "收紧臀部，把髋部稍微抬高，保持身体成一条直线。" },
      { code: "plank-pike", name: "髋部抬高", correction: "髋部稍微放下，让肩、髋、踝回到同一直线。" },
      { code: "plank-neck", name: "颈部代偿", correction: "目光看向双手前方地面，保持颈部自然延伸。" },
    ],
    cues: ["肘在肩下", "收紧臀部", "均匀呼吸"],
    metrics: ["有效保持时长", "身体对齐角", "姿势稳定性"],
    accent: "from-sky-500/15 to-indigo-400/10",
  },
  {
    id: "pushup",
    name: "俯卧撑",
    englishName: "Push-up",
    category: "upper-body",
    difficulty: "intermediate",
    unit: "reps",
    view: "side",
    aiStatus: "demo",
    aiNote: "本期仅演示与手动计数；AI 评估将在通过独立验收后开放。",
    summary: "上肢推力动作。保持身体成直线，肘部弯曲让胸口接近地面后推起。",
    muscles: ["胸大肌", "三角肌前束", "肱三头肌", "核心"],
    equipment: ["徒手"],
    defaultSets: 3,
    defaultReps: 10,
    restSeconds: 60,
    steps: [
      "双手略宽于肩撑地，身体从头到脚保持一条直线。",
      "吸气，屈肘让胸口接近地面，肘部与身体约呈 45°。",
      "呼气，推地回到起始位置，避免塌腰或耸肩。",
    ],
    errors: [
      { code: "pushup-hip", name: "髋部下沉", correction: "收紧核心和臀部，保持身体从头到脚成一条直线。" },
      { code: "pushup-depth", name: "动作幅度不足", correction: "让胸口更接近地面，再推起完成一次。" },
    ],
    cues: ["身体成直线", "肘部稍收", "推地呼气"],
    metrics: ["肘角幅度", "身体线条", "动作节奏"],
    accent: "from-amber-500/15 to-orange-400/10",
  },
  {
    id: "lunge",
    name: "弓步蹲",
    englishName: "Lunge",
    category: "lower-body",
    difficulty: "intermediate",
    unit: "reps",
    view: "front",
    aiStatus: "demo",
    aiNote: "本期仅演示与手动计数；AI 评估将在通过独立验收后开放。",
    summary: "单侧下肢动作。向前迈步下蹲，前后膝同时弯曲，保持身体稳定。",
    muscles: ["股四头肌", "臀大肌", "小腿肌群", "核心"],
    equipment: ["徒手"],
    defaultSets: 3,
    defaultReps: 10,
    restSeconds: 60,
    steps: [
      "站直后向前迈出一步，保持骨盆朝前。",
      "下蹲至前后膝约 90°，前膝沿脚尖方向。",
      "前脚发力站起，回到起始位置后换侧。",
    ],
    errors: [
      { code: "lunge-depth", name: "前腿幅度不足", correction: "前腿再向下弯曲一点，让大腿接近水平。" },
      { code: "lunge-balance", name: "身体晃动", correction: "缩小步幅，收紧核心，保持骨盆稳定。" },
    ],
    cues: ["步幅稳定", "前膝对脚尖", "躯干直立"],
    metrics: ["前膝角度", "步幅", "左右稳定"],
    accent: "from-violet-500/15 to-fuchsia-400/10",
  },
  {
    id: "jumping-jack",
    name: "开合跳",
    englishName: "Jumping Jack",
    category: "full-body",
    difficulty: "beginner",
    unit: "reps",
    view: "front",
    aiStatus: "demo",
    aiNote: "本期仅演示与手动计数；AI 评估将在通过独立验收后开放。",
    summary: "全身热身动作。双脚开合的同时双臂上下摆动，保持轻快节奏。",
    muscles: ["全身", "心肺", "肩部", "小腿肌群"],
    equipment: ["徒手"],
    defaultSets: 3,
    defaultReps: 20,
    restSeconds: 45,
    steps: [
      "双脚并拢站立，双臂自然垂于体侧。",
      "跳起时双脚向外打开，同时双臂上举过头。",
      "再次跳起回到并脚姿势，双臂回到体侧，保持节奏。",
    ],
    errors: [
      { code: "jack-arms", name: "手臂未展开", correction: "尝试把手臂举到头顶上方，让动作更完整。" },
      { code: "jack-feet", name: "双脚未打开", correction: "落地时让双脚有足够宽度，再跳回并脚。" },
    ],
    cues: ["落地轻", "节奏均匀", "手臂过头"],
    metrics: ["手脚展开幅度", "左右同步", "动作节奏"],
    accent: "from-rose-500/15 to-pink-400/10",
  },
]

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

export function listExercises() {
  return EXERCISES
}

export function getExercise(id: string | undefined): Exercise | undefined {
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

export function defaultTarget(exercise: Exercise) {
  if (exercise.unit === "seconds") return exercise.defaultDuration ?? 30
  return exercise.defaultReps ?? 10
}

export type ExerciseFilter = {
  category?: ExerciseCategory | "all"
  difficulty?: Difficulty | "all"
  query?: string
}

export function filterExercises(filter: ExerciseFilter) {
  const query = filter.query?.trim().toLowerCase() ?? ""
  return EXERCISES.filter((exercise) => {
    if (filter.category && filter.category !== "all" && exercise.category !== filter.category) return false
    if (filter.difficulty && filter.difficulty !== "all" && exercise.difficulty !== filter.difficulty) return false
    if (!query) return true
    return (
      exercise.name.toLowerCase().includes(query) ||
      exercise.englishName.toLowerCase().includes(query) ||
      exercise.muscles.some((muscle) => muscle.toLowerCase().includes(query))
    )
  })
}

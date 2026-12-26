import { isBirthDate } from "./elements"

export const DIET_LIFE_PATHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const

export type DietLifePathNumber = (typeof DIET_LIFE_PATHS)[number]

export type DietLifePathCard = {
  number: DietLifePathNumber
  title: string
  motto: string
  tags: string[]
  gifts: string[]
  watch: string[]
  closing: string
}

function digitSum(value: string | number) {
  return String(value)
    .split("")
    .reduce((sum, digit) => sum + Number(digit), 0)
}

export function isDietLifePathNumber(value: unknown): value is DietLifePathNumber {
  return DIET_LIFE_PATHS.includes(value as DietLifePathNumber)
}

export function lifePathFromSolarDate(solarDate: string): DietLifePathNumber | null {
  if (!isBirthDate(solarDate)) return null
  let next = digitSum(solarDate.replaceAll("-", ""))
  while (next > 9 && next !== 11 && next !== 22 && next !== 33) {
    next = digitSum(next)
  }
  return isDietLifePathNumber(next) ? next : null
}

const ZH: Record<DietLifePathNumber, Omit<DietLifePathCard, "number">> = {
  1: {
    title: "开路的人",
    motto: "先迈出一小步，这一餐也会跟上。",
    tags: ["行动快", "自己定节奏", "先做再调"],
    gifts: ["先定这一餐怎么开始", "把选择收成一件小事"],
    watch: ["别用着急代替饿", "开场太猛容易后面补"],
    closing: "路是一步一步走稳的。",
  },
  2: {
    title: "相伴的人",
    motto: "节奏可以慢，但不必一个人硬撑。",
    tags: ["在意气氛", "需要回应", "适合结伴"],
    gifts: ["把这一餐吃成陪伴", "饿了就说出来"],
    watch: ["别为了合群加餐", "先照顾自己的饱饿"],
    closing: "被好好对待，也包括好好吃饭。",
  },
  3: {
    title: "说清楚的人",
    motto: "把想吃的讲明白，比闷头加餐更稳。",
    tags: ["感受直接", "需要表达", "兴致来得快"],
    gifts: ["先说此刻想吃什么", "把热闹留在桌上"],
    watch: ["兴致高时容易不知停", "别用零食代替说话"],
    closing: "说清楚了，这一餐就轻一点。",
  },
  4: {
    title: "定顺序的人",
    motto: "先排好这一餐的顺序，身体会跟上。",
    tags: ["喜欢确定", "按步来", "重落实"],
    gifts: ["先菜后饭，或先热后甜", "给自己一个停筷点"],
    watch: ["计划被打乱时容易将就", "别把一次例外当成整天"],
    closing: "顺序在，节奏就还在。",
  },
  5: {
    title: "留弹性的人",
    motto: "可以有变化，也要留一条边界。",
    tags: ["爱新鲜", "不喜拘束", "现场感强"],
    gifts: ["允许换一道，但不无限加", "先吃真正想吃的那一口"],
    watch: ["新鲜感过去后容易空", "别把自由吃成没有停点"],
    closing: "弹性不是没有边。",
  },
  6: {
    title: "先照料的人",
    motto: "先顾自己这一餐，再顾桌上的热闹。",
    tags: ["会照顾人", "责任感", "容易先紧别人"],
    gifts: ["先给自己盛好", "把关心放回自己碗里"],
    watch: ["别吃别人剩下的负担", "照料别人前先停筷看自己"],
    closing: "你也被允许被照顾。",
  },
  7: {
    title: "先看清的人",
    motto: "饿和馋分开看，这一餐会清楚很多。",
    tags: ["观察细", "需要安静", "不爱被催"],
    gifts: ["先停十秒再决定加不加", "离开屏幕吃完这一口"],
    watch: ["想太多时容易忘了吃", "也容易事后补回来"],
    closing: "看清了，再慢慢吃。",
  },
  8: {
    title: "掌舵的人",
    motto: "你来定节奏，不必被气氛推着走。",
    tags: ["目标感", "能收住", "重结果"],
    gifts: ["先定今天吃到哪里停", "把决定权拿回自己手里"],
    watch: ["别用紧绷证明掌控", "收得太死容易反弹"],
    closing: "掌舵是稳，不是绷。",
  },
  9: {
    title: "会收束的人",
    motto: "吃到刚好，把余下的留给休息。",
    tags: ["能放下", "顾全场", "收尾清楚"],
    gifts: ["给这一餐一个结束动作", "吃完就离开餐桌"],
    watch: ["别因为不好意思而续上", "收束不是苛责"],
    closing: "刚好，就是今天的完成。",
  },
  11: {
    title: "照见的人",
    motto: "敏感是信号，先停一下再决定。",
    tags: ["感受快", "容易被带动", "需要缓冲"],
    gifts: ["先喝一口温的", "把情绪和饥饿分开"],
    watch: ["波动大时容易找吃的安放", "别急着给自己下结论"],
    closing: "先照见，再选择。",
  },
  22: {
    title: "筑基的人",
    motto: "大目标拆成这一餐能完成的小事。",
    tags: ["能坚持", "看长远", "重基础"],
    gifts: ["今天只完成一件饮食小事", "把基础动作重复一遍"],
    watch: ["别因一次没做好就全盘否定", "基础比完美更重要"],
    closing: "基在，路就还在。",
  },
  33: {
    title: "温养的人",
    motto: "温柔对待自己，不等于放任这一餐。",
    tags: ["心软", "会体谅", "需要边界"],
    gifts: ["用温和的方式停下来", "给自己一句不责备的提醒"],
    watch: ["心软时容易再来一点", "温柔也可以有停点"],
    closing: "温养自己，也成全这一餐。",
  },
}

const EN: Record<DietLifePathNumber, Omit<DietLifePathCard, "number">> = {
  1: {
    title: "The one who starts",
    motto: "Take one small step, and this meal can follow.",
    tags: ["Moves first", "Sets the pace", "Adjusts later"],
    gifts: ["Decide how this meal begins", "Turn the choice into one small act"],
    watch: ["Don't let hurry stand in for hunger", "A hard start often asks for more later"],
    closing: "A steady path is walked one step at a time.",
  },
  2: {
    title: "The one who keeps company",
    motto: "The pace can be slow. You do not have to hold it alone.",
    tags: ["Notices the room", "Needs a reply", "Easier together"],
    gifts: ["Let this meal be company", "Say it when you are hungry"],
    watch: ["Don't add food just to match the table", "Check your own hunger first"],
    closing: "Being well treated includes eating well.",
  },
  3: {
    title: "The one who says it plainly",
    motto: "Naming what you want is steadier than adding in silence.",
    tags: ["Direct feeling", "Needs to speak", "Mood arrives fast"],
    gifts: ["Say what you want right now", "Leave the noise on the table"],
    watch: ["High spirits can forget the stop", "Don't let snacks replace talking"],
    closing: "Once it is said, the meal can be lighter.",
  },
  4: {
    title: "The one who sets the order",
    motto: "Set the order of this meal, and the body can follow.",
    tags: ["Likes certainty", "Goes step by step", "Follows through"],
    gifts: ["Vegetables first, or warm before sweet", "Give yourself a place to pause"],
    watch: ["A broken plan can turn into settling", "One exception is not the whole day"],
    closing: "If the order holds, the rhythm holds.",
  },
  5: {
    title: "The one who leaves room",
    motto: "Change is allowed. A boundary still helps.",
    tags: ["Likes novelty", "Dislikes a tight rein", "Lives in the moment"],
    gifts: ["Swap one dish, don't keep adding", "Eat the bite you actually want"],
    watch: ["Novelty fading can feel empty", "Freedom still needs a stopping point"],
    closing: "Room to move is not the same as no edge.",
  },
  6: {
    title: "The one who cares first",
    motto: "Tend your own meal, then the table.",
    tags: ["Looks after others", "Responsible", "Puts others first"],
    gifts: ["Serve yourself first", "Put the care back in your own bowl"],
    watch: ["Don't eat the leftover burden", "Pause before looking after everyone else"],
    closing: "You are allowed to be cared for too.",
  },
  7: {
    title: "The one who looks first",
    motto: "Separate hunger from craving, and this meal gets clearer.",
    tags: ["Notices details", "Needs quiet", "Dislikes being rushed"],
    gifts: ["Wait ten seconds before adding more", "Leave the screen for this bite"],
    watch: ["Overthinking can skip the meal", "It can also bring a later refill"],
    closing: "See it clearly, then eat slowly.",
  },
  8: {
    title: "The one who holds the helm",
    motto: "You set the pace. The room does not have to push you.",
    tags: ["Goal-minded", "Can hold a line", "Cares about the result"],
    gifts: ["Decide where today stops", "Take the decision back"],
    watch: ["Don't use tightness to prove control", "Holding too hard can rebound"],
    closing: "Steering is steadiness, not strain.",
  },
  9: {
    title: "The one who can close",
    motto: "Eat until it is enough, and leave the rest for rest.",
    tags: ["Can let go", "Reads the room", "Clear endings"],
    gifts: ["Give the meal a closing act", "Leave the table when it is done"],
    watch: ["Don't continue just to be polite", "Closing is not blame"],
    closing: "Enough is today's finish.",
  },
  11: {
    title: "The one who sees the signal",
    motto: "Sensitivity is information. Pause, then choose.",
    tags: ["Feels quickly", "Easily moved", "Needs a buffer"],
    gifts: ["Take a warm sip first", "Separate mood from hunger"],
    watch: ["A swing can send you looking for food", "Don't rush to judge yourself"],
    closing: "See it first, then choose.",
  },
  22: {
    title: "The one who lays the base",
    motto: "Break the large aim into what this meal can finish.",
    tags: ["Can keep going", "Looks far", "Values the base"],
    gifts: ["Finish one eating task today", "Repeat the basic move"],
    watch: ["One miss is not the whole plan", "The base matters more than perfect"],
    closing: "If the base holds, the path holds.",
  },
  33: {
    title: "The one who tends gently",
    motto: "Being kind to yourself is not the same as letting the meal run on.",
    tags: ["Soft-hearted", "Makes room", "Needs a boundary"],
    gifts: ["Stop in a gentle way", "Give yourself a reminder without blame"],
    watch: ["Softness can add one more bite", "Kindness can still have a stop"],
    closing: "Tend yourself, and let this meal be complete.",
  },
}

const YUE: Record<DietLifePathNumber, Omit<DietLifePathCard, "number">> = {
  1: {
    title: "开路嘅人",
    motto: "先行一小步，呢餐都会跟上。",
    tags: ["行动快", "自己定节奏", "先做再调"],
    gifts: ["先定呢餐点开始", "将选择收成一件小事"],
    watch: ["唔好用着急代替饿", "开场太猛容易后面补"],
    closing: "路系一步一步行稳嘅。",
  },
  2: {
    title: "相伴嘅人",
    motto: "节奏可以慢，但唔使一个人硬撑。",
    tags: ["在意气氛", "需要回应", "适合结伴"],
    gifts: ["将呢餐食成陪伴", "饿咗就讲出嚟"],
    watch: ["唔好为咗合群加餐", "先照顾自己饱未"],
    closing: "被好好对待，也包括好好食饭。",
  },
  3: {
    title: "讲清楚嘅人",
    motto: "将想食嘅讲明白，好过收埋加餐。",
    tags: ["感受直接", "需要表达", "兴致嚟得快"],
    gifts: ["先讲而家想食咩", "将热闹留喺台上"],
    watch: ["兴致高时容易唔知停", "唔好用零食代替讲嘢"],
    closing: "讲清楚咗，呢餐就轻啲。",
  },
  4: {
    title: "定顺序嘅人",
    motto: "先排好呢餐顺序，身体会跟上。",
    tags: ["鍾意确定", "按步嚟", "重落实"],
    gifts: ["先菜后饭，或者先热后甜", "畀自己一个停筷点"],
    watch: ["计划乱咗容易将就", "一次例外唔等于成日"],
    closing: "顺序喺度，节奏就仲喺度。",
  },
  5: {
    title: "留弹性嘅人",
    motto: "可以有变化，都要留一条边界。",
    tags: ["爱新鲜", "唔鍾意拘束", "现场感强"],
    gifts: ["可以换一道，但唔好无限加", "先食真正想食嗰啖"],
    watch: ["新鲜感过咗容易空", "自由都要有停点"],
    closing: "弹性唔等于冇边。",
  },
  6: {
    title: "先照料嘅人",
    motto: "先顾自己呢餐，再顾台上热闹。",
    tags: ["会照顾人", "责任感", "容易先紧人哋"],
    gifts: ["先帮自己装好", "将关心放返自己碗度"],
    watch: ["唔好食人哋剩低嘅负担", "照顾人前先停筷睇自己"],
    closing: "你都被允许被照顾。",
  },
  7: {
    title: "先睇清嘅人",
    motto: "饿同想食分开睇，呢餐会清楚好多。",
    tags: ["观察细", "需要安静", "唔鍾意被催"],
    gifts: ["先停十秒再决定加唔加", "离开屏幕食完呢啖"],
    watch: ["谂太多容易唔记得食", "亦都容易事后补返"],
    closing: "睇清咗，再慢慢食。",
  },
  8: {
    title: "掌舵嘅人",
    motto: "你嚟定节奏，唔使被气氛推住走。",
    tags: ["目标感", "收得住", "重结果"],
    gifts: ["先定今日食到边度停", "将决定权拎返自己手"],
    watch: ["唔好用紧绷证明掌控", "收得太死容易反弹"],
    closing: "掌舵系稳，唔系绷。",
  },
  9: {
    title: "识收束嘅人",
    motto: "食到刚好，剩低嘅留畀休息。",
    tags: ["放得低", "顾全场", "收尾清楚"],
    gifts: ["畀呢餐一个结束动作", "食完就离开饭台"],
    watch: ["唔好因为唔好意思而续上", "收束唔系苛责"],
    closing: "刚好，就系今日嘅完成。",
  },
  11: {
    title: "照见嘅人",
    motto: "敏感系信号，先停一停再决定。",
    tags: ["感受快", "容易被带动", "需要缓冲"],
    gifts: ["先饮一啖暖嘅", "将情绪同饥饿分开"],
    watch: ["波动大时容易搵嘢食安放", "唔好急住帮自己下结论"],
    closing: "先照见，再选择。",
  },
  22: {
    title: "筑基嘅人",
    motto: "大目标拆成呢餐做得到嘅小事。",
    tags: ["捱得住", "睇得远", "重基础"],
    gifts: ["今日只完成一件饮食小事", "将基础动作重复一次"],
    watch: ["唔好一次未做好就全盘否定", "基础好比完美更重要"],
    closing: "基喺度，路就仲喺度。",
  },
  33: {
    title: "温养嘅人",
    motto: "温柔对待自己，唔等于放任呢餐。",
    tags: ["心软", "识体谅", "需要边界"],
    gifts: ["用温和嘅方式停低", "畀自己一句唔责备嘅提醒"],
    watch: ["心软时容易再嚟少少", "温柔都可以有停点"],
    closing: "温养自己，也成全呢餐。",
  },
}

export function dietLifePathCard(number: DietLifePathNumber, locale: "zh" | "yue" | "en"): DietLifePathCard {
  const table = locale === "en" ? EN : locale === "yue" ? YUE : ZH
  return { number, ...table[number] }
}

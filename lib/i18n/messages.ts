import type { DietSolarTerm } from "@/lib/diet/time"
import type { Locale } from "@/lib/i18n/locale"

export type Messages = {
  meta: {
    siteTitle: string
    titleTemplate: string
    siteDescription: string
  }
  nav: {
    language: string
    chinese: string
    cantonese: string
    english: string
    signIn: string
    signUp: string
    signOut: string
  }
  home: {
    eyebrow: string
    headline: string
    lead: string
    cta: string
    navLabel: string
    soon: string
    guidesTitle: string
    guidesDesc: string
    guidesMark: string
    blogTitle: string
    blogDesc: string
    blogMark: string
    toolsTitle: string
    toolsDesc: string
    toolsMark: string
    fitTitle: string
    fitDesc: string
    fitMark: string
    dietTitle: string
    dietDesc: string
    dietMark: string
  }
  diet: {
    title: string
    description: string
    eyebrow: string
    headline: string
    lead: string
    pendingTitle: string
    pendingLead: string
    mealDeepTitle: string
    todayEyebrow: string
    todayHeadline: string
    todayLead: string
    todayNeedBirth: string
    todayBackLife: string
    lifeNumberLabel: string
    lifeKicker: string
    lifeBadgeCore: string
    lifeBadgeGift: string
    lifeBadgeWatch: string
    lifeBadgeInner: string
    lifeBadgeEnv: string
    lifeAdjustBirth: string
    lifeTagsTitle: string
    lifeCoreLabel: string
    lifeTagCore: string
    lifeTagGrowth: string
    lifeTagInner: string
    lifeTagEnv: string
    lifeCoreTitle: string
    lifeGiftTitle: string
    lifeWatchTitle: string
    lifeAdjustTitle: string
    lifeInnerTitle: string
    lifeEnvTitle: string
    lifeEnvFit: string
    lifeEnvUnfit: string
    lifeGenerating: string
    lifeError: string
    lifeToToday: string
    moreTitle: string
    tagsTitle: string
    tagsRhythm: string
    tagsFit: string
    tagsWatch: string
    giftTitle: string
    watchTitle: string
    finaleLabel: string
    buddyPactTitle: string
    shareDrawOwn: string
    solarLines: Record<DietSolarTerm, string>
    sceneDaily: string
    sceneTea: string
    sceneMeal: string
    sceneRescue: string
    noteLabel: string
    notePlaceholder: string
    draw: string
    drawing: string
    revealSkip: string
    careTitle: string
    careFallback: string
    error: string
    dayStem: string
    actionLabel: string
    birthTitle: string
    birthBody: string
    birthLoading: string
    birthError: string
    birthLoginHint: string
    birthLogin: string
    birthLunarYear: string
    birthLunarMonth: string
    birthLunarDay: string
    birthLunarLeap: string
    birthTimeLabel: string
    birthSubmit: string
    birthSaving: string
    birthSave: string
    birthReady: string
    disclaimer: string
    checkinTitle: string
    checkinLead: string
    checkinLoading: string
    checkinError: string
    checkinSaved: string
    checkinCurrent: string
    checkinEmpty: string
    sealToday: string
    sealThree: string
    sealSeven: string
    slotLunch: string
    slotTea: string
    slotEvening: string
    slotAdHoc: string
    actionKept: string
    actionOverate: string
    actionNoBloating: string
    actionSkipped: string
    makeQuickLink: string
    copyLink: string
    copied: string
    copyFailed: string
    buddyTitle: string
    buddyLead: string
    buddyCreate: string
    buddyCreating: string
    buddyCreated: string
    buddyRemaining: string
    buddyOpen: string
    buddyError: string
    buddyEyebrow: string
    buddyHeadline: string
    buddyPageLead: string
    buddyLoading: string
    buddyHostHint: string
    buddyJoinLead: string
    buddyMonthLabel: string
    buddyMonthSuffix: string
    buddyJoin: string
    buddyJoining: string
    buddyWait: string
    buddyInviteTitle: string
    buddyInviteLead: string
    buddyHostRole: string
    buddyBuddyRole: string
    buddyCheckinTitle: string
    buddyCheckinCurrent: string
    buddyCheckinSaved: string
    buddySceneHotpot: string
    buddySceneMilkTea: string
    buddySceneBbq: string
    buddySceneLightMeal: string
    buddyMoodAfterWork: string
    buddyMoodHungry: string
    buddyMoodSocial: string
    buddyMoodCalm: string
    buddyBucketWood: string
    buddyBucketFire: string
    buddyBucketEarth: string
    buddyBucketMetal: string
    buddyBucketWater: string
    buddyBucketBalance: string
    quickEyebrow: string
    quickHeadline: string
    quickLead: string
    quickHint: string
    quickMissing: string
    quickInvalid: string
    quickSaved: string
    backToday: string
    shareCreate: string
    shareCreating: string
    shareCreated: string
    shareError: string
    shareOpen: string
    shareEyebrow: string
    shareHeadline: string
    shareLead: string
    shareMissing: string
    shareExpired: string
    eraseTitle: string
    eraseLead: string
    eraseLoginHint: string
    eraseStart: string
    eraseConfirm: string
    eraseCancel: string
    eraseSaving: string
    eraseDone: string
    eraseError: string
  }
  guides: {
    title: string
    description: string
    introBefore: string
    introAfter: string
    emptyTitle: string
    emptyBefore: string
    emptyAfter: string
    emptyEnd: string
    back: string
    open: string
    notFound: string
    fallbackDescription: string
  }
  footer: {
    rights: string
  }
  auth: {
    loginTitle: string
    loginDescription: string
    loginMeta: string
    registerTitle: string
    registerDescription: string
    registerMeta: string
    loading: string
    email: string
    password: string
    nickname: string
    signingIn: string
    signIn: string
    signingUp: string
    signUp: string
    or: string
    githubSignIn: string
    githubSignUp: string
    noAccount: string
    hasAccount: string
    signInFailed: string
    signUpFailed: string
    idleNotice: string
    wechat: string
    wechatOpening: string
    wechatHint: string
    wechatExpired: string
    wechatRetry: string
    registerLead: string
    registerLeadGithub: string
    loginLead: string
    loginLeadGithub: string
    loginLeadWechat: string
    loginLeadWechatGithub: string
    bindTitle: string
    bindLead: string
    comingSoon: string
    methodEmail: string
    methodPhone: string
    bindHint: string
    phoneSoon: string
    binding: string
    confirmBind: string
    methodClosed: string
  }
  password: {
    show: string
    hide: string
    met: string
    unmet: string
    required: string
    minLength: string
  }
  idle: {
    title: string
    body: string
    stay: string
  }
  play: {
    title: string
    description: string
    eyebrow: string
    lead: string
    quarkTitle: string
    quarkLead: string
    qr: string
    qrWaiting: string
    qrExpired: string
    qrHint: string
    qrLoading: string
    qrConnecting: string
    qrRefresh: string
    qrClose: string
    qrSameDevice: string
    filesLoading: string
    refreshToken: string
    deviceId: string
    bind: string
    unlink: string
    linked: string
    root: string
    back: string
    empty: string
    subtitles: string
    subtitleLead: string
    player: string
    idle: string
    files: string
    collapse: string
    fullscreen: string
    exitFullscreen: string
    localFile: string
    sidecar: string
    search: string
    url: string
    loadUrl: string
    offset: string
    noCue: string
    noTiming: string
    browserHint: string
    assrtCredit: string
    assrtTitle: string
    advanced: string
    assrtOwn: string
    assrtSite: string
    assrtToken: string
    assrtQuota: string
    saveAssrt: string
    clearAssrt: string
    failed: string
    localNote: string
    history: string
    kinds: {
      folder: string
      video: string
      audio: string
      subtitle: string
    }
  }
}

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))
}

const zh: Messages = {
  meta: {
    siteTitle: "凌风蝉 · cicadar",
    titleTemplate: "%s · 凌风蝉",
    siteDescription: "凌风蝉（cicadar）— 旅行攻略、博客与小工具，持续更新。",
  },
  nav: {
    language: "语言",
    chinese: "中文",
    cantonese: "粤语",
    english: "English",
    signIn: "登录",
    signUp: "注册",
    signOut: "退出",
  },
  home: {
    eyebrow: "旅行 · 记录 · 小工具",
    headline: "风起了，路还长",
    lead: "旅行攻略和小工具已经上线；博客会陆续补上。",
    cta: "查看旅行攻略",
    navLabel: "站点入口",
    soon: "即将开放",
    guidesTitle: "旅行攻略",
    guidesDesc: "可执行的行程页，持续更新",
    guidesMark: "旅",
    blogTitle: "博客",
    blogDesc: "随笔与记录",
    blogMark: "文",
    toolsTitle: "小工具",
    toolsDesc: "一些顺手的功能",
    toolsMark: "具",
    fitTitle: "健身训练",
    fitDesc: "深蹲自动计数、平板支撑计时，视频不上传",
    fitMark: "健",
    dietTitle: "命途减肥",
    dietDesc: "先看生命数字，再细化今日饮食节奏。需要农历生日。",
    dietMark: "签",
  },
  diet: {
    title: "命途减肥",
    description: "先看生命数字，再细化今日饮食节奏。",
    eyebrow: "生命 · 数字",
    headline: "先看见自己的生命数字",
    lead: "填写农历生日后揭开。今日食签会按这个节奏继续细化。",
    pendingTitle: "今日食签",
    pendingLead: "揭开后，你会看到今天这一餐怎么走。",
    mealDeepTitle: "今日食签",
    todayEyebrow: "今日 · 食签",
    todayHeadline: "按你的节奏揭开今日食签",
    todayLead: "这一页只谈今天这一餐怎么走。",
    todayNeedBirth: "先回到生命数字页填写农历生日，再来揭今日食签。",
    todayBackLife: "回到生命数字",
    lifeNumberLabel: "生命数字",
    lifeKicker: "生命数字星图",
    lifeBadgeCore: "核心",
    lifeBadgeGift: "可走",
    lifeBadgeWatch: "留意",
    lifeBadgeInner: "内在",
    lifeBadgeEnv: "环境",
    lifeAdjustBirth: "调整生日与资料",
    lifeTagsTitle: "标签速览",
    lifeCoreLabel: "核心节奏",
    lifeTagCore: "核心能量",
    lifeTagGrowth: "成长课题",
    lifeTagInner: "内在状态",
    lifeTagEnv: "环境偏好",
    lifeCoreTitle: "核心底色",
    lifeGiftTitle: "可以这样走",
    lifeWatchTitle: "留意",
    lifeAdjustTitle: "可用的调整",
    lifeInnerTitle: "内在天气",
    lifeEnvTitle: "适合待的地方",
    lifeEnvFit: "适合",
    lifeEnvUnfit: "不太适合",
    lifeGenerating: "正在生成生命数字专页…",
    lifeError: "生命数字专页暂时不可用，请稍后再试。",
    lifeToToday: "去揭今日食签",
    moreTitle: "今日还可",
    tagsTitle: "今日标签",
    tagsRhythm: "今日节奏",
    tagsFit: "适合",
    tagsWatch: "留意",
    giftTitle: "今日可做",
    watchTitle: "今日留意",
    finaleLabel: "一句收尾",
    buddyPactTitle: "共同约定",
    shareDrawOwn: "揭开我的今日食签",
    solarLines: {
      小寒: "寒气还在，热食慢吃，身体更容易跟上。",
      大寒: "一年最冷的几天，先顾温热，再谈吃多少。",
      立春: "节气刚转，先把胃口叫醒，不必一次吃满。",
      雨水: "湿气渐起，清淡一点，也给肠胃留空。",
      惊蛰: "万物要动，正餐仍按自己的节奏停筷。",
      春分: "昼夜均分，这一餐也求一个刚好。",
      清明: "气清的日子，少一点厚重，多一点停顿。",
      谷雨: "雨生百谷，吃饭也适合慢慢嚼、慢慢停。",
      立夏: "暑气初来，先喝温水，再决定要不要加餐。",
      小满: "将满未满，七分饱就够把这一餐走完。",
      芒种: "忙的时候更要坐下吃，别边走边咽。",
      夏至: "昼最长，正餐仍按自己的节奏，不跟着天光加码。",
      小暑: "热了容易贪凉，冰饮可以少一口。",
      大暑: "暑气最盛，温热的一口比冰的更稳。",
      立秋: "暑气未尽，饮食开始收一收，不必骤然改。",
      处暑: "热要退了，把甜和冰慢慢放回可选。",
      白露: "露水渐凉，晚饭适合早一点、暖一点。",
      秋分: "又到均分，这一餐求稳，不求多。",
      寒露: "凉意加深，热食比生冷更贴这一季。",
      霜降: "草木将收，晚饭后给自己一段停下来的时间。",
      立冬: "冬天开场，先把这一餐吃暖，再谈克制。",
      小雪: "天渐寒，热汤热饭比零食更能接住饿。",
      大雪: "寒意铺开，正餐吃完就停，夜里少翻零食。",
      冬至: "昼最短，这一餐温热吃完，把夜晚留给休息。",
    },
    sceneDaily: "今日节奏",
    sceneTea: "午茶",
    sceneMeal: "正餐",
    sceneRescue: "救场",
    noteLabel: "想补充一句也可以（可选）",
    notePlaceholder: "例如：下午有点想喝甜的",
    draw: "揭开今日食签",
    drawing: "正在揭签…",
    revealSkip: "点一下跳过",
    careTitle: "先照顾好自己",
    careFallback: "这段内容已经超出饮食签文的陪伴范围，请先联系身边可信的人或专业支持。",
    error: "暂时没抽出签，请稍后再试。",
    dayStem: "日干",
    actionLabel: "3 分钟微动作",
    birthTitle: "农历生日",
    birthBody: "农历生日是一切的起点。时辰可选。未登录也可以先在本机揭开生命数字；登录后会加密保存。",
    birthLoading: "正在读取资料…",
    birthError: "出生信息暂时不可用，请稍后再试。",
    birthLoginHint: "登录后可把农历生日加密保存到账号。",
    birthLogin: "去登录",
    birthLunarYear: "农历年",
    birthLunarMonth: "农历月",
    birthLunarDay: "农历日",
    birthLunarLeap: "闰月",
    birthTimeLabel: "出生时间（可选）",
    birthSubmit: "揭开生命数字",
    birthSaving: "正在揭开…",
    birthSave: "保存农历生日",
    birthReady: "已保存出生信息。可修改后再次保存。",
    disclaimer: "仅提供日常饮食灵感与情绪陪伴，不构成医疗、诊断或营养处方建议。",
    checkinTitle: "今日打卡",
    checkinLead: "记下这一时段吃得怎样。未登录也可以打卡，快捷链接只预览、确认后才写入。",
    checkinLoading: "正在读取打卡…",
    checkinError: "打卡暂时不可用，请稍后再试。",
    checkinSaved: "已记下这一时段。",
    checkinCurrent: "本时段已记：",
    checkinEmpty: "这个时段还没有打卡。",
    sealToday: "今日走稳",
    sealThree: "三日走稳",
    sealSeven: "七日走稳",
    slotLunch: "午餐",
    slotTea: "午茶",
    slotEvening: "晚间",
    slotAdHoc: "临时",
    actionKept: "守住了",
    actionOverate: "吃多了",
    actionNoBloating: "没怎么胀",
    actionSkipped: "先跳过",
    makeQuickLink: "生成快捷链接",
    copyLink: "复制",
    copied: "已复制",
    copyFailed: "复制失败，请手动选中链接。",
    buddyTitle: "饭局合盘",
    buddyLead: "登录后可开一局。把链接发给搭子，对方不用注册也能加入。打开链接只预览，提交后才成局。",
    buddyCreate: "开一局饭局",
    buddyCreating: "正在开局…",
    buddyCreated: "邀请链接已生成。",
    buddyRemaining: "今日还可开局：",
    buddyOpen: "打开这一局",
    buddyError: "合盘暂时不可用，请稍后再试。",
    buddyEyebrow: "饭局 · 合盘",
    buddyHeadline: "一起把这一餐走稳",
    buddyPageLead: "打开链接只会看到预览。搭子提交月份和心情后，才会生成合盘签。",
    buddyLoading: "正在读取合盘…",
    buddyHostHint: "发起方节奏：",
    buddyJoinLead: "选出生月份和此刻心情即可加入，不用注册，也不会保存出生日期。",
    buddyMonthLabel: "出生月份",
    buddyMonthSuffix: "月",
    buddyJoin: "加入这一局",
    buddyJoining: "正在加入…",
    buddyWait: "已开局。把邀请链接发给搭子，对方加入后会生成合盘签。",
    buddyInviteTitle: "来揭这一局",
    buddyInviteLead: "提交月份和心情后，才会揭开合盘签。",
    buddyHostRole: "发起方：",
    buddyBuddyRole: "搭子：",
    buddyCheckinTitle: "这一局吃得怎样",
    buddyCheckinCurrent: "你已记下：",
    buddyCheckinSaved: "已记下这一局。",
    buddySceneHotpot: "火锅",
    buddySceneMilkTea: "奶茶",
    buddySceneBbq: "烧烤",
    buddySceneLightMeal: "轻食",
    buddyMoodAfterWork: "刚下班",
    buddyMoodHungry: "有点饿",
    buddyMoodSocial: "想热闹",
    buddyMoodCalm: "想慢慢吃",
    buddyBucketWood: "木系",
    buddyBucketFire: "火系",
    buddyBucketEarth: "土系",
    buddyBucketMetal: "金系",
    buddyBucketWater: "水系",
    buddyBucketBalance: "通用节奏",
    quickEyebrow: "快捷 · 打卡",
    quickHeadline: "确认这一时段",
    quickLead: "打开链接只会看到预览。点选结果后才会记下。",
    quickHint: "邮件或聊天里的链接被扫描时，不会自动打卡。",
    quickMissing: "缺少打卡链接参数。",
    quickInvalid: "打卡链接无效或已过期。",
    quickSaved: "已记下：",
    backToday: "回到今日食签",
    shareCreate: "分享这张签",
    shareCreating: "正在生成短链…",
    shareCreated: "公开短链已生成。卡片不含身份信息。",
    shareError: "分享暂时不可用，请稍后再试。",
    shareOpen: "打开这张分享签",
    shareEyebrow: "公开 · 食签",
    shareHeadline: "一张可以转给别人的食签",
    shareLead: "这张卡片只保留当日节奏，不含登录身份、出生信息或打卡记录。",
    shareMissing: "这张分享签不存在。",
    shareExpired: "这张分享签已过期。",
    eraseTitle: "删除命途减肥数据",
    eraseLead: "登录后可删除命盘、打卡和合盘记录。主站账号会保留，删除后无法恢复。",
    eraseLoginHint: "删除数据需要先登录。",
    eraseStart: "删除这些数据",
    eraseConfirm: "确认删除，且无法恢复",
    eraseCancel: "先不删",
    eraseSaving: "正在删除…",
    eraseDone: "命盘、打卡和合盘记录已删除。主站账号仍保留。",
    eraseError: "删除暂时不可用，请稍后再试。",
  },
  guides: {
    title: "旅行攻略",
    description: "凌风蝉 · 旅行攻略列表",
    introBefore: "由 travel-guide 生成的行程页。新攻略写入仓库 ",
    introAfter: " 后同步上线。",
    emptyTitle: "暂无攻略",
    emptyBefore: "添加 ",
    emptyAfter: " 后执行 ",
    emptyEnd: "。",
    back: "← 旅行攻略",
    open: "单独打开",
    notFound: "攻略未找到",
    fallbackDescription: "凌风蝉旅行攻略",
  },
  footer: {
    rights: "版权所有",
  },
  auth: {
    loginTitle: "登录",
    loginDescription: "继续你的旅行攻略、记录与小工具。",
    loginMeta: "登录凌风蝉（cicadar）账号。",
    registerTitle: "注册",
    registerDescription: "欢迎加入，从这里出发。",
    registerMeta: "注册凌风蝉（cicadar）账号。",
    loading: "加载中…",
    email: "邮箱",
    password: "密码",
    nickname: "昵称",
    signingIn: "登录中…",
    signIn: "登录",
    signingUp: "注册中…",
    signUp: "注册",
    or: "或",
    githubSignIn: "使用 GitHub 登录",
    githubSignUp: "使用 GitHub 注册/登录",
    noAccount: "还没有账号？",
    hasAccount: "已有账号？",
    signInFailed: "登录失败，请检查邮箱与密码",
    signUpFailed: "注册失败，请稍后重试",
    idleNotice: "因长时间无操作已自动退出，请重新登录。",
    wechat: "微信登录",
    wechatOpening: "正在打开小程序…",
    wechatHint: "请在小程序中完成授权，然后回到本页。",
    wechatExpired: "登录已超时，请重新点击微信登录",
    wechatRetry: "请重新点击微信登录",
    registerLead: "填写以下信息即可完成注册。",
    registerLeadGithub: "填写以下信息即可完成注册；也可在下方使用 GitHub。",
    loginLead: "使用邮箱密码登录凌风蝉",
    loginLeadGithub: "使用邮箱密码或 GitHub 登录凌风蝉",
    loginLeadWechat: "使用微信或邮箱密码登录凌风蝉",
    loginLeadWechatGithub: "使用微信、邮箱密码或 GitHub 登录凌风蝉",
    bindTitle: "完善账号",
    bindLead: "微信登录成功。请绑定登录方式后继续，后续将支持手机号。",
    comingSoon: "（即将支持）",
    methodEmail: "邮箱",
    methodPhone: "手机号",
    bindHint: "已有账号则验证密码并合并；没有账号则用该邮箱创建密码登录。",
    phoneSoon: "手机号绑定即将支持，请先使用邮箱。",
    binding: "绑定中…",
    confirmBind: "确认绑定",
    methodClosed: "该绑定方式暂未开放",
  },
  password: {
    show: "显示密码",
    hide: "隐藏密码",
    met: "已满足：",
    unmet: "未满足：",
    required: "要求：",
    minLength: "至少 {n} 位",
  },
  idle: {
    title: "即将因闲置退出登录",
    body: "约 {time} 后自动退出。继续操作可保持登录。",
    stay: "继续使用",
  },
  play: {
    title: "网盘播放",
    description: "用自己的夸克网盘播放音频和视频。",
    eyebrow: "小工具",
    lead: "连上夸克，播放网盘里的音频和视频。",
    quarkTitle: "夸克",
    quarkLead: "用夸克 App 扫码，或填入 refresh token 和 device id。",
    qr: "扫码登录",
    qrWaiting: "夸克登录二维码",
    qrExpired: "二维码过期了，请再扫一次。",
    qrHint: "使用夸克 app 扫码",
    qrLoading: "正在获取二维码",
    qrConnecting: "正在连接",
    qrRefresh: "刷新二维码",
    qrClose: "关闭",
    qrSameDevice: "刷新会沿用这台设备，不会再占一个新名额。如果还是这句，先在夸克 App 里去掉一台已登录的设备。",
    filesLoading: "正在读取目录",
    refreshToken: "refresh token",
    deviceId: "device id",
    bind: "用已有令牌登录",
    unlink: "断开连接",
    linked: "已连接 {name}",
    root: "全部文件",
    back: "上一级",
    empty: "这个文件夹里没有能播的音频或视频",
    subtitles: "字幕",
    subtitleLead: "点一句，跳到对应时间。",
    player: "播放",
    idle: "选一个文件开始播放",
    files: "文件浏览",
    collapse: "收起",
    fullscreen: "全屏",
    exitFullscreen: "退出全屏",
    localFile: "本地文件",
    sidecar: "文件夹里的字幕",
    search: "搜索字幕",
    url: "字幕链接",
    loadUrl: "载入",
    offset: "偏差（秒）",
    noCue: "还没有字幕",
    noTiming: "这份字幕没有时间轴",
    browserHint: "浏览器可能播不了这个格式，mp4 和 mp3 更稳妥。",
    assrtCredit: "字幕来自",
    assrtTitle: "射手网",
    advanced: "高级设置",
    assrtOwn: "你的 Token，尾号 {tail}，每分钟 {quota} 次。",
    assrtSite: "现在用站点的额度，每分钟 {quota} 次。换上自己的 Token 后，可以按你的额度来。",
    assrtToken: "射手网 Token",
    assrtQuota: "每分钟",
    saveAssrt: "换上我的",
    clearAssrt: "改回站点的",
    failed: "没完成，请再试一次",
    localNote: "未登录时，进度记在这台浏览器。登录后跟账号走，同一部片子留较新的进度。",
    history: "最近看过",
    kinds: { folder: "文件夹", video: "视频", audio: "音频", subtitle: "字幕" },
  },
}

const en: Messages = {
  meta: {
    siteTitle: "凌风蝉 · cicadar",
    titleTemplate: "%s · cicadar",
    siteDescription: "cicadar — travel guides, notes, and small tools, updated over time.",
  },
  nav: {
    language: "Language",
    chinese: "中文",
    cantonese: "Cantonese",
    english: "English",
    signIn: "Sign in",
    signUp: "Sign up",
    signOut: "Sign out",
  },
  home: {
    eyebrow: "Travel · notes · tools",
    headline: "The wind is up; the road ahead is long",
    lead: "Travel guides and tools are live. Notes will follow.",
    cta: "Browse travel guides",
    navLabel: "Site sections",
    soon: "Coming soon",
    guidesTitle: "Travel guides",
    guidesDesc: "Ready-to-follow itineraries, updated over time",
    guidesMark: "G",
    blogTitle: "Notes",
    blogDesc: "Essays and records",
    blogMark: "N",
    fitTitle: "Fitness",
    fitDesc: "Auto-count squats, time your planks, video stays on your device",
    fitMark: "F",
    dietTitle: "Destiny Diet",
    dietDesc: "See your life number first, then refine today's eating rhythm. A lunar birthday is required.",
    dietMark: "D",
    toolsTitle: "Tools",
    toolsDesc: "A few handy things",
    toolsMark: "T",
  },
  diet: {
    title: "Destiny Diet",
    description: "Life number first, then today's eating rhythm.",
    eyebrow: "Life · number",
    headline: "See your life number first",
    lead: "Enter a lunar birthday to reveal it. Today's meal card then follows that rhythm.",
    pendingTitle: "Today's card",
    pendingLead: "Reveal it to see how this meal can go.",
    mealDeepTitle: "Today's meal card",
    todayEyebrow: "Today · card",
    todayHeadline: "Reveal today's card in your rhythm",
    todayLead: "This page is only about today's meal.",
    todayNeedBirth: "Go back to the life-number page, enter a lunar birthday, then reveal today's card.",
    todayBackLife: "Back to life number",
    lifeNumberLabel: "Life number",
    lifeKicker: "LIFE NUMBER MAP",
    lifeBadgeCore: "CORE",
    lifeBadgeGift: "PATH",
    lifeBadgeWatch: "WATCH",
    lifeBadgeInner: "INNER",
    lifeBadgeEnv: "PLACE",
    lifeAdjustBirth: "Adjust birthday and data",
    lifeTagsTitle: "Tags",
    lifeCoreLabel: "Core rhythm",
    lifeTagCore: "Core energy",
    lifeTagGrowth: "Growth task",
    lifeTagInner: "Inner state",
    lifeTagEnv: "Setting",
    lifeCoreTitle: "Core tone",
    lifeGiftTitle: "What helps",
    lifeWatchTitle: "Watch for",
    lifeAdjustTitle: "A usable shift",
    lifeInnerTitle: "Inner weather",
    lifeEnvTitle: "Where you settle",
    lifeEnvFit: "Fits",
    lifeEnvUnfit: "Less so",
    lifeGenerating: "Preparing the life-number page…",
    lifeError: "The life-number page is unavailable right now. Please try again.",
    lifeToToday: "Reveal today's card",
    moreTitle: "Also today",
    tagsTitle: "Today's tags",
    tagsRhythm: "Rhythm",
    tagsFit: "Fits today",
    tagsWatch: "Watch for",
    giftTitle: "What to do",
    watchTitle: "A gentle pause",
    finaleLabel: "One line to keep",
    buddyPactTitle: "Shared pact",
    shareDrawOwn: "Reveal my card for today",
    solarLines: {
      小寒: "The cold is still here. Eat warm food slowly so your body can keep up.",
      大寒: "These are the coldest days. Warmth first, then portion.",
      立春: "The season just turned. Wake the appetite gently; no need to fill up at once.",
      雨水: "Damp air is rising. Keep the meal lighter and leave a little room.",
      惊蛰: "Everything starts to stir. Stop at your own pace anyway.",
      春分: "Day and night are even. Let this meal be just enough.",
      清明: "A clearer day. Less heaviness, more pause.",
      谷雨: "Rain feeds the grain. Chew slowly and stop slowly.",
      立夏: "Heat is arriving. Sip warm water before deciding on more food.",
      小满: "Almost full is enough to finish this meal.",
      芒种: "Busy days still need a seated meal. Do not eat on the move.",
      夏至: "The longest day. Keep your own pace; do not add food just because it is light.",
      小暑: "Heat makes cold drinks tempting. One less sip is fine.",
      大暑: "The hottest stretch. A warm bite is steadier than ice.",
      立秋: "Heat is not gone yet. Ease the meal without a sudden rewrite.",
      处暑: "The heat is leaving. Sweets and ice can go back to optional.",
      白露: "Dew is cooler. An earlier, warmer dinner fits.",
      秋分: "Even again. Keep this meal steady, not larger.",
      寒露: "The air is cooler. Warm food sits better than raw cold.",
      霜降: "The plants are drawing in. After dinner, give yourself a pause.",
      立冬: "Winter opens. Warm this meal first, then talk restraint.",
      小雪: "It is getting colder. Soup and rice hold hunger better than snacks.",
      大雪: "Cold is spreading. Finish the meal, then leave night snacks alone.",
      冬至: "The shortest day. Finish a warm meal, then leave the night for rest.",
    },
    sceneDaily: "Daily rhythm",
    sceneTea: "Afternoon tea",
    sceneMeal: "Main meal",
    sceneRescue: "Reset",
    noteLabel: "Add a short note if you want (optional)",
    notePlaceholder: "For example: I feel like something sweet this afternoon",
    draw: "Reveal today's card",
    drawing: "Revealing…",
    revealSkip: "Tap to skip",
    careTitle: "Please take care of yourself first",
    careFallback: "This is beyond a meal card. Please reach out to someone you trust or professional support.",
    error: "The card could not be drawn. Please try again.",
    dayStem: "Day stem ",
    actionLabel: "3-minute micro action",
    birthTitle: "Lunar birthday",
    birthBody:
      "A lunar birthday is the starting point. Birth time is optional. You can reveal the life number on this device without signing in; signing in stores it encrypted.",
    birthLoading: "Loading profile…",
    birthError: "Birth details are unavailable right now. Please try again.",
    birthLoginHint: "Sign in to save the lunar birthday to your account.",
    birthLogin: "Sign in",
    birthLunarYear: "Lunar year",
    birthLunarMonth: "Lunar month",
    birthLunarDay: "Lunar day",
    birthLunarLeap: "Leap month",
    birthTimeLabel: "Birth time (optional)",
    birthSubmit: "Reveal life number",
    birthSaving: "Revealing…",
    birthSave: "Save lunar birthday",
    birthReady: "Birth details are saved. You can update them anytime.",
    disclaimer:
      "For everyday meal inspiration and emotional company only. Not medical, diagnostic, or nutrition advice.",
    checkinTitle: "Today's check-in",
    checkinLead:
      "Log how this window went. You can check in without signing in. Quick links only preview until you confirm.",
    checkinLoading: "Loading check-ins…",
    checkinError: "Check-in is unavailable right now. Please try again.",
    checkinSaved: "Saved for this window.",
    checkinCurrent: "This window: ",
    checkinEmpty: "No check-in for this window yet.",
    sealToday: "Steady",
    sealThree: "3 days",
    sealSeven: "7 days",
    slotLunch: "Lunch",
    slotTea: "Tea",
    slotEvening: "Evening",
    slotAdHoc: "Anytime",
    actionKept: "Kept it",
    actionOverate: "Overate",
    actionNoBloating: "No bloating",
    actionSkipped: "Skipped",
    makeQuickLink: "Make a quick link",
    copyLink: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed. Please select the link yourself.",
    buddyTitle: "Shared meal card",
    buddyLead:
      "Sign in to open a table. Send the link to a buddy; they can join without an account. Opening the link only previews until they submit.",
    buddyCreate: "Open a shared meal",
    buddyCreating: "Opening…",
    buddyCreated: "Invite link is ready.",
    buddyRemaining: "Tables left today: ",
    buddyOpen: "Open this table",
    buddyError: "Shared meal cards are unavailable right now. Please try again.",
    buddyEyebrow: "Meal · together",
    buddyHeadline: "Keep this meal steady together",
    buddyPageLead:
      "Opening the link only shows a preview. The shared card appears after a buddy submits a birth month and mood.",
    buddyLoading: "Loading this table…",
    buddyHostHint: "Host rhythm: ",
    buddyJoinLead: "Pick a birth month and current mood to join. No account is needed, and no birth date is stored.",
    buddyMonthLabel: "Birth month",
    buddyMonthSuffix: "",
    buddyJoin: "Join this table",
    buddyJoining: "Joining…",
    buddyWait: "The table is open. Send the invite link; the shared card appears after a buddy joins.",
    buddyInviteTitle: "Reveal this table",
    buddyInviteLead: "The shared card appears after a birth month and mood are submitted.",
    buddyHostRole: "Host: ",
    buddyBuddyRole: "Buddy: ",
    buddyCheckinTitle: "How did this meal go",
    buddyCheckinCurrent: "You logged: ",
    buddyCheckinSaved: "Saved for this table.",
    buddySceneHotpot: "Hotpot",
    buddySceneMilkTea: "Milk tea",
    buddySceneBbq: "Barbecue",
    buddySceneLightMeal: "Light meal",
    buddyMoodAfterWork: "Just off work",
    buddyMoodHungry: "A bit hungry",
    buddyMoodSocial: "Here to linger",
    buddyMoodCalm: "Want to eat slowly",
    buddyBucketWood: "Wood",
    buddyBucketFire: "Fire",
    buddyBucketEarth: "Earth",
    buddyBucketMetal: "Metal",
    buddyBucketWater: "Water",
    buddyBucketBalance: "General rhythm",
    quickEyebrow: "Quick · check-in",
    quickHeadline: "Confirm this window",
    quickLead: "Opening the link only shows a preview. The check-in is saved after you choose a result.",
    quickHint: "Mail or chat scanners will not write a check-in.",
    quickMissing: "This check-in link is missing its token.",
    quickInvalid: "This check-in link is invalid or expired.",
    quickSaved: "Saved: ",
    backToday: "Back to today's card",
    shareCreate: "Share this card",
    shareCreating: "Creating a short link…",
    shareCreated: "The public link is ready. It does not include identity details.",
    shareError: "Sharing is unavailable right now. Please try again.",
    shareOpen: "Open this shared card",
    shareEyebrow: "Public · card",
    shareHeadline: "A card you can pass along",
    shareLead:
      "This card keeps only the day's rhythm. It does not include login identity, birth details, or check-ins.",
    shareMissing: "This shared card was not found.",
    shareExpired: "This shared card has expired.",
    eraseTitle: "Delete Destiny Diet data",
    eraseLead:
      "Sign in to delete birth details, check-ins, and shared meals. The main account stays, and deleted data cannot be restored.",
    eraseLoginHint: "Sign in before deleting this data.",
    eraseStart: "Delete this data",
    eraseConfirm: "Delete permanently",
    eraseCancel: "Keep the data",
    eraseSaving: "Deleting…",
    eraseDone: "Birth details, check-ins, and shared meals are deleted. The main account stays.",
    eraseError: "Delete is unavailable right now. Please try again.",
  },
  guides: {
    title: "Travel guides",
    description: "cicadar travel guides",
    introBefore: "Itinerary pages from travel-guide. New guides go live after they land in ",
    introAfter: ".",
    emptyTitle: "No guides yet",
    emptyBefore: "Add ",
    emptyAfter: ", then run ",
    emptyEnd: ".",
    back: "← Travel guides",
    open: "Open alone",
    notFound: "Guide not found",
    fallbackDescription: "A cicadar travel guide",
  },
  footer: {
    rights: "All rights reserved.",
  },
  auth: {
    loginTitle: "Sign in",
    loginDescription: "Pick up your guides, notes, and tools.",
    loginMeta: "Sign in to your cicadar account.",
    registerTitle: "Sign up",
    registerDescription: "Welcome. Start from here.",
    registerMeta: "Create a cicadar account.",
    loading: "Loading…",
    email: "Email",
    password: "Password",
    nickname: "Name",
    signingIn: "Signing in…",
    signIn: "Sign in",
    signingUp: "Creating account…",
    signUp: "Sign up",
    or: "or",
    githubSignIn: "Continue with GitHub",
    githubSignUp: "Continue with GitHub",
    noAccount: "New here?",
    hasAccount: "Already have an account?",
    signInFailed: "Could not sign in. Check the email and password.",
    signUpFailed: "Could not create the account. Try again in a moment.",
    idleNotice: "You were signed out after a stretch of inactivity. Sign in again.",
    wechat: "WeChat",
    wechatOpening: "Opening the mini program…",
    wechatHint: "Approve access in the mini program, then come back here.",
    wechatExpired: "That sign-in timed out. Try WeChat again.",
    wechatRetry: "Try WeChat again.",
    registerLead: "Fill in the form to create an account.",
    registerLeadGithub: "Fill in the form, or continue with GitHub below.",
    loginLead: "Sign in with email and password.",
    loginLeadGithub: "Sign in with email or GitHub.",
    loginLeadWechat: "Sign in with WeChat or email.",
    loginLeadWechatGithub: "Sign in with WeChat, email, or GitHub.",
    bindTitle: "Finish your account",
    bindLead: "WeChat sign-in worked. Link a sign-in method to continue. Phone numbers come later.",
    comingSoon: " (soon)",
    methodEmail: "Email",
    methodPhone: "Phone",
    bindHint:
      "If this email already has an account, we check the password and merge. Otherwise we create a password sign-in for it.",
    phoneSoon: "Phone linking is not ready yet. Use email for now.",
    binding: "Linking…",
    confirmBind: "Link account",
    methodClosed: "That option is not open yet.",
  },
  password: {
    show: "Show password",
    hide: "Hide password",
    met: "Met: ",
    unmet: "Not met: ",
    required: "Required: ",
    minLength: "At least {n} characters",
  },
  idle: {
    title: "About to sign out",
    body: "Signing out in about {time}. Stay active to keep the session.",
    stay: "Stay signed in",
  },
  play: {
    title: "Playback",
    description: "Play audio and video from your Quark drive.",
    eyebrow: "Tools",
    lead: "Connect Quark and play what's stored there.",
    quarkTitle: "Quark",
    quarkLead: "Scan with the Quark app, or enter a refresh token and device id.",
    qr: "Scan to sign in",
    qrWaiting: "Quark sign-in code",
    qrExpired: "That code expired. Scan again.",
    qrHint: "Scan with the Quark app",
    qrLoading: "Getting the code",
    qrConnecting: "Connecting",
    qrRefresh: "Refresh the code",
    qrClose: "Close",
    qrSameDevice:
      "Refreshing keeps this device, so it does not take another slot. If this remains, remove a signed-in device in the Quark app.",
    filesLoading: "Reading this folder",
    refreshToken: "refresh token",
    deviceId: "device id",
    bind: "Sign in with a token",
    unlink: "Disconnect",
    linked: "Connected, {name}",
    root: "All files",
    back: "Up",
    empty: "Nothing playable in this folder",
    subtitles: "Subtitles",
    subtitleLead: "Click a line to jump there.",
    player: "Player",
    idle: "Choose a file to play",
    files: "Files",
    collapse: "Hide",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    localFile: "Local file",
    sidecar: "Subtitle in this folder",
    search: "Find subtitles",
    url: "Subtitle link",
    loadUrl: "Load",
    offset: "Shift (sec)",
    noCue: "No subtitles yet",
    noTiming: "This subtitle has no timings",
    browserHint: "This format may not play. mp4 and mp3 usually do.",
    assrtCredit: "Subtitles from",
    assrtTitle: "assrt.net",
    advanced: "Advanced",
    assrtOwn: "Your token, ending {tail}, {quota} times a minute.",
    assrtSite: "Using the site allowance, {quota} times a minute. Add your own token to use yours.",
    assrtToken: "Your assrt.net token",
    assrtQuota: "Per minute",
    saveAssrt: "Use my token",
    clearAssrt: "Use the site's",
    failed: "That didn't go through. Try again.",
    localNote:
      "Signed out, progress stays in this browser. After you sign in, it follows your account, and the newer progress is kept.",
    history: "Recent",
    kinds: { folder: "Folder", video: "Video", audio: "Audio", subtitle: "Subtitle" },
  },
}

const yue: Messages = {
  meta: {
    siteTitle: "凌风蝉 · cicadar",
    titleTemplate: "%s · 凌风蝉",
    siteDescription: "凌风蝉（cicadar）— 旅行攻略、博客同小工具，持续更新。",
  },
  nav: {
    language: "语言",
    chinese: "中文",
    cantonese: "粤语",
    english: "English",
    signIn: "登入",
    signUp: "注册",
    signOut: "登出",
  },
  home: {
    eyebrow: "旅行 · 记录 · 小工具",
    headline: "风起咗，路仲长",
    lead: "旅行攻略同小工具已经上线；博客会陆续补上。",
    cta: "睇旅行攻略",
    navLabel: "网站入口",
    soon: "就快开放",
    guidesTitle: "旅行攻略",
    guidesDesc: "照住行嘅行程页，持续更新",
    guidesMark: "旅",
    blogTitle: "博客",
    blogDesc: "随笔同记录",
    blogMark: "文",
    fitTitle: "健身训练",
    fitDesc: "深蹲自动计数、平板支撑计时，视频唔上传",
    fitMark: "健",
    dietTitle: "命途减肥",
    dietDesc: "先睇生命数字，再细化今日饮食节奏。需要农历生日。",
    dietMark: "签",
    toolsTitle: "小工具",
    toolsDesc: "一啲顺手嘅功能",
    toolsMark: "具",
  },
  diet: {
    title: "命途减肥",
    description: "先睇生命数字，再细化今日饮食节奏。",
    eyebrow: "生命 · 数字",
    headline: "先睇见自己嘅生命数字",
    lead: "填农历生日之后揭开。今日食签会按呢个节奏继续细化。",
    pendingTitle: "今日食签",
    pendingLead: "揭开之后，你会睇到今日呢餐点行。",
    mealDeepTitle: "今日食签",
    todayEyebrow: "今日 · 食签",
    todayHeadline: "按你嘅节奏揭开今日食签",
    todayLead: "呢页只谈今日呢餐点行。",
    todayNeedBirth: "先返生命数字页填农历生日，再嚟揭今日食签。",
    todayBackLife: "返去生命数字",
    lifeNumberLabel: "生命数字",
    lifeKicker: "生命数字星图",
    lifeBadgeCore: "核心",
    lifeBadgeGift: "可走",
    lifeBadgeWatch: "留意",
    lifeBadgeInner: "内在",
    lifeBadgeEnv: "环境",
    lifeAdjustBirth: "调整生日同资料",
    lifeTagsTitle: "标签速览",
    lifeCoreLabel: "核心节奏",
    lifeTagCore: "核心能量",
    lifeTagGrowth: "成长课题",
    lifeTagInner: "内在状态",
    lifeTagEnv: "环境偏好",
    lifeCoreTitle: "核心底色",
    lifeGiftTitle: "可以咁行",
    lifeWatchTitle: "留意",
    lifeAdjustTitle: "用得着嘅调整",
    lifeInnerTitle: "内在天气",
    lifeEnvTitle: "适合待嘅地方",
    lifeEnvFit: "适合",
    lifeEnvUnfit: "唔太适合",
    lifeGenerating: "生成紧生命数字专页…",
    lifeError: "生命数字专页暂时用唔到，请阵间再试。",
    lifeToToday: "去揭今日食签",
    moreTitle: "今日仲可以",
    tagsTitle: "今日标签",
    tagsRhythm: "今日节奏",
    tagsFit: "适合",
    tagsWatch: "留意",
    giftTitle: "今日可做",
    watchTitle: "今日留意",
    finaleLabel: "一句收尾",
    buddyPactTitle: "共同约定",
    shareDrawOwn: "揭开我嘅今日食签",
    solarLines: {
      小寒: "寒气仲喺度，热食慢食，身体更容易跟上。",
      大寒: "一年最冻嗰几日，先顾温热，再讲食几多。",
      立春: "节气啱转，先叫醒胃口，唔使一次食满。",
      雨水: "湿气渐起，清淡啲，都畀肠胃留空。",
      惊蛰: "万物要动，正餐仍然按自己节奏停筷。",
      春分: "昼夜均分，呢一餐都求一个刚好。",
      清明: "气清嘅日子，少啲厚重，多啲停顿。",
      谷雨: "雨生百谷，食饭都适合慢慢嚼、慢慢停。",
      立夏: "暑气初来，先饮暖水，再决定使唔使加餐。",
      小满: "将满未满，七分饱就够行完呢一餐。",
      芒种: "忙嘅时候更加要坐低食，唔好边行边吞。",
      夏至: "昼最长，正餐仍然按自己节奏，唔好跟住天光加码。",
      小暑: "热咗容易贪凉，冻饮可以少一啖。",
      大暑: "暑气最盛，温热一啖比冻嘅更稳。",
      立秋: "暑气未尽，饮食开始收一收，唔使突然改。",
      处暑: "热要退喇，甜同冻慢慢放返做可选。",
      白露: "露水渐凉，晚饭适合早啲、暖啲。",
      秋分: "又到均分，呢一餐求稳，唔求多。",
      寒露: "凉意加深，热食比生冷更贴呢一季。",
      霜降: "草木将收，晚饭后畀自己一段停低嚟嘅时间。",
      立冬: "冬天开场，先将呢一餐食暖，再讲克制。",
      小雪: "天渐寒，热汤热饭比零食更接得住饿。",
      大雪: "寒意铺开，正餐食完就停，夜里少翻零食。",
      冬至: "昼最短，呢一餐温热食完，将夜晚留畀休息。",
    },
    sceneDaily: "今日节奏",
    sceneTea: "午茶",
    sceneMeal: "正餐",
    sceneRescue: "救场",
    noteLabel: "想补充一句都可以（可选）",
    notePlaceholder: "例如：下昼有啲想饮甜嘅",
    draw: "揭开今日食签",
    drawing: "揭紧签…",
    revealSkip: "撳一下跳過",
    careTitle: "先照顾好自己",
    careFallback: "呢段内容已经超出饮食签文嘅陪伴范围，请先联系身边可信嘅人或专业支持。",
    error: "暂时未抽出签，请阵间再试。",
    dayStem: "日干",
    actionLabel: "3 分钟微动作",
    birthTitle: "农历生日",
    birthBody: "农历生日系一切嘅起点。时辰可选。未登录都可以先喺本机揭开生命数字；登录之后会加密保存。",
    birthLoading: "读紧资料…",
    birthError: "出生资料暂时用唔到，请阵间再试。",
    birthLoginHint: "登录之后可以将农历生日加密保存到账号。",
    birthLogin: "去登录",
    birthLunarYear: "农历年",
    birthLunarMonth: "农历月",
    birthLunarDay: "农历日",
    birthLunarLeap: "闰月",
    birthTimeLabel: "出生时间（可选）",
    birthSubmit: "揭开生命数字",
    birthSaving: "揭紧…",
    birthSave: "保存农历生日",
    birthReady: "已保存出生资料。可以改完再保存。",
    disclaimer: "只提供日常饮食灵感同情绪陪伴，唔构成医疗、诊断或营养处方建议。",
    checkinTitle: "今日打卡",
    checkinLead: "记低呢个时段食得点。未登录都可以打卡，快捷链接只预览，确认之后先写入。",
    checkinLoading: "读紧打卡…",
    checkinError: "打卡暂时用唔到，请阵间再试。",
    checkinSaved: "已经记低呢个时段。",
    checkinCurrent: "呢个时段已记：",
    checkinEmpty: "呢个时段仲未打卡。",
    sealToday: "今日走穩",
    sealThree: "三日走穩",
    sealSeven: "七日走穩",
    slotLunch: "午餐",
    slotTea: "午茶",
    slotEvening: "晚间",
    slotAdHoc: "临时",
    actionKept: "守住咗",
    actionOverate: "食多咗",
    actionNoBloating: "冇点胀",
    actionSkipped: "先跳过",
    makeQuickLink: "产生快捷链接",
    copyLink: "复制",
    copied: "已复制",
    copyFailed: "复制失败，请自己拣选链接。",
    buddyTitle: "饭局合盘",
    buddyLead: "登录之后可以开一局。将链接发畀搭子，对方唔使注册都可以加入。打开链接只预览，提交之后先成局。",
    buddyCreate: "开一局饭局",
    buddyCreating: "开紧局…",
    buddyCreated: "邀请链接已经整好。",
    buddyRemaining: "今日仲可以开局：",
    buddyOpen: "打开呢一局",
    buddyError: "合盘暂时用唔到，请阵间再试。",
    buddyEyebrow: "饭局 · 合盘",
    buddyHeadline: "一齐将呢餐行稳",
    buddyPageLead: "打开链接只会睇到预览。搭子提交月份同心境之后，先会生成合盘签。",
    buddyLoading: "读紧合盘…",
    buddyHostHint: "发起方节奏：",
    buddyJoinLead: "拣出生月份同而家心境就可以加入，唔使注册，亦唔会保存出生日期。",
    buddyMonthLabel: "出生月份",
    buddyMonthSuffix: "月",
    buddyJoin: "加入呢一局",
    buddyJoining: "加入紧…",
    buddyWait: "已经开局。将邀请链接发畀搭子，对方加入之后会生成合盘签。",
    buddyInviteTitle: "来揭呢一局",
    buddyInviteLead: "提交月份同心境之后，先会揭开合盘签。",
    buddyHostRole: "发起方：",
    buddyBuddyRole: "搭子：",
    buddyCheckinTitle: "呢一局食得点",
    buddyCheckinCurrent: "你已记低：",
    buddyCheckinSaved: "已经记低呢一局。",
    buddySceneHotpot: "火锅",
    buddySceneMilkTea: "奶茶",
    buddySceneBbq: "烧烤",
    buddySceneLightMeal: "轻食",
    buddyMoodAfterWork: "啱收工",
    buddyMoodHungry: "有啲饿",
    buddyMoodSocial: "想热闹",
    buddyMoodCalm: "想慢慢食",
    buddyBucketWood: "木系",
    buddyBucketFire: "火系",
    buddyBucketEarth: "土系",
    buddyBucketMetal: "金系",
    buddyBucketWater: "水系",
    buddyBucketBalance: "通用节奏",
    quickEyebrow: "快捷 · 打卡",
    quickHeadline: "确认呢个时段",
    quickLead: "打开链接只会睇到预览。拣完结果先会记低。",
    quickHint: "邮件或者倾偈入面嘅链接就算被扫描，都唔会自动打卡。",
    quickMissing: "打卡链接缺少参数。",
    quickInvalid: "打卡链接无效或者已经过期。",
    quickSaved: "已记低：",
    backToday: "返去今日食签",
    shareCreate: "分享呢张签",
    shareCreating: "整紧短链…",
    shareCreated: "公开短链已经整好。卡片唔含身份资料。",
    shareError: "分享暂时用唔到，请阵间再试。",
    shareOpen: "打开呢张分享签",
    shareEyebrow: "公开 · 食签",
    shareHeadline: "一张可以转畀人嘅食签",
    shareLead: "呢张卡片只留当日节奏，唔含登录身份、出生资料或者打卡记录。",
    shareMissing: "搵唔到呢张分享签。",
    shareExpired: "呢张分享签已经过期。",
    eraseTitle: "删除命途减肥资料",
    eraseLead: "登录之后可以删除命盘、打卡同合盘记录。主站账号会留低，删咗就恢复唔到。",
    eraseLoginHint: "删除资料需要先登录。",
    eraseStart: "删除呢啲资料",
    eraseConfirm: "确认删除，而且恢复唔到",
    eraseCancel: "先唔删",
    eraseSaving: "删紧…",
    eraseDone: "命盘、打卡同合盘记录已经删除。主站账号仍然保留。",
    eraseError: "删除暂时用唔到，请阵间再试。",
  },
  guides: {
    title: "旅行攻略",
    description: "凌风蝉 · 旅行攻略列表",
    introBefore: "由 travel-guide 生成嘅行程页。新攻略写进仓库 ",
    introAfter: " 之后就会同步上线。",
    emptyTitle: "暂时未有攻略",
    emptyBefore: "添加 ",
    emptyAfter: " 之后执行 ",
    emptyEnd: "。",
    back: "← 旅行攻略",
    open: "单独打开",
    notFound: "搵唔到攻略",
    fallbackDescription: "凌风蝉旅行攻略",
  },
  footer: {
    rights: "版权所有",
  },
  auth: {
    loginTitle: "登入",
    loginDescription: "继续你嘅旅行攻略、记录同小工具。",
    loginMeta: "登入凌风蝉（cicadar）账号。",
    registerTitle: "注册",
    registerDescription: "欢迎加入，由呢度出发。",
    registerMeta: "注册凌风蝉（cicadar）账号。",
    loading: "载入紧…",
    email: "邮箱",
    password: "密码",
    nickname: "昵称",
    signingIn: "登入紧…",
    signIn: "登入",
    signingUp: "注册紧…",
    signUp: "注册",
    or: "或者",
    githubSignIn: "用 GitHub 登入",
    githubSignUp: "用 GitHub 注册／登入",
    noAccount: "未有账号？",
    hasAccount: "已经有账号？",
    signInFailed: "登入失败，请检查邮箱同密码",
    signUpFailed: "注册失败，请阵间再试",
    idleNotice: "因为好耐冇操作，已经自动登出，请重新登入。",
    wechat: "微信登入",
    wechatOpening: "打开紧小程序…",
    wechatHint: "请喺小程序度完成授权，然后返嚟呢页。",
    wechatExpired: "登入超时咗，请再撳微信登入",
    wechatRetry: "请再撳微信登入",
    registerLead: "填好以下资料就可以完成注册。",
    registerLeadGithub: "填好以下资料就可以完成注册；亦可以喺下面用 GitHub。",
    loginLead: "用邮箱密码登入凌风蝉",
    loginLeadGithub: "用邮箱密码或者 GitHub 登入凌风蝉",
    loginLeadWechat: "用微信或者邮箱密码登入凌风蝉",
    loginLeadWechatGithub: "用微信、邮箱密码或者 GitHub 登入凌风蝉",
    bindTitle: "完善账号",
    bindLead: "微信登入成功。请绑定登入方式再继续，之后会支持手机号。",
    comingSoon: "（就快支持）",
    methodEmail: "邮箱",
    methodPhone: "手机号",
    bindHint: "如果呢个邮箱已经有账号，就验密码再合并；未有账号就用呢个邮箱开密码登入。",
    phoneSoon: "手机号绑定就快支持，请先用邮箱。",
    binding: "绑定紧…",
    confirmBind: "确认绑定",
    methodClosed: "呢种绑定方式暂时未开放",
  },
  password: {
    show: "显示密码",
    hide: "隐藏密码",
    met: "已经符合：",
    unmet: "未符合：",
    required: "要求：",
    minLength: "最少 {n} 个字",
  },
  idle: {
    title: "就快因为闲置登出",
    body: "大约 {time} 之后自动登出。继续操作就可以保持登入。",
    stay: "继续用",
  },
  play: {
    title: "网盘播放",
    description: "用自己嘅夸克网盘播放音频同视频。",
    eyebrow: "小工具",
    lead: "连上夸克，播网盘入面嘅音频同视频。",
    quarkTitle: "夸克",
    quarkLead: "用夸克 App 扫码，或者填 refresh token 同 device id。",
    qr: "扫码登入",
    qrWaiting: "夸克登入二维码",
    qrExpired: "二维码过期咗，请再扫一次。",
    qrHint: "用夸克 app 扫码",
    qrLoading: "获取紧二维码",
    qrConnecting: "连接紧",
    qrRefresh: "刷新二维码",
    qrClose: "关闭",
    qrSameDevice: "刷新会沿用呢部设备，唔会再占一个新名额。如果仲系呢句，先喺夸克 App 去掉一台已经登入嘅设备。",
    filesLoading: "读取紧目录",
    refreshToken: "refresh token",
    deviceId: "device id",
    bind: "用已有令牌登入",
    unlink: "断开连接",
    linked: "已经连接 {name}",
    root: "全部文件",
    back: "上一级",
    empty: "呢个文件夹冇得播嘅音频或者视频",
    subtitles: "字幕",
    subtitleLead: "点一句，就跳去对应时间。",
    player: "播放",
    idle: "拣一个文件开始播",
    files: "文件浏览",
    collapse: "收起",
    fullscreen: "全屏",
    exitFullscreen: "退出全屏",
    localFile: "本地文件",
    sidecar: "文件夹入面嘅字幕",
    search: "搜字幕",
    url: "字幕链接",
    loadUrl: "载入",
    offset: "偏差（秒）",
    noCue: "未有字幕",
    noTiming: "呢份字幕冇时间轴",
    browserHint: "浏览器可能播唔到呢个格式，mp4 同 mp3 稳阵啲。",
    assrtCredit: "字幕来自",
    assrtTitle: "射手网",
    advanced: "高级设置",
    assrtOwn: "你嘅 Token，尾号 {tail}，每分钟 {quota} 次。",
    assrtSite: "而家用紧站点额度，每分钟 {quota} 次。换上自己嘅 Token 之后，就可以跟你嘅额度。",
    assrtToken: "射手网 Token",
    assrtQuota: "每分钟",
    saveAssrt: "换上我嘅",
    clearAssrt: "改返站点嘅",
    failed: "未完成，请再试一次",
    localNote: "未登入时，进度记喺呢部浏览器。登入之后跟账号走，同一部片留较新嘅进度。",
    history: "最近睇过",
    kinds: { folder: "文件夹", video: "视频", audio: "音频", subtitle: "字幕" },
  },
}

export const messages: Record<Locale, Messages> = { zh, yue, en }

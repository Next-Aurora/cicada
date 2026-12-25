# 健身训练模块实施计划（cicada Fit · `/fit`）

> 参考 `ai-fitness-implementation-plan.md`，并按本仓库现状调整：站点是 Next.js 16 + React 19 + Tailwind 4，
> 登录与业务数据由外部 cicadar-api 维护，本仓库不直接新增 Prisma 表。因此首版采用 **local-first** 方式，
> 训练数据、模板、日程与设置保存在浏览器本地（`localStorage`），摄像头画面与姿态推理完全留在设备上。
>
> 命名约定：公开路由统一使用短路径。本模块使用 `/fit`，目录、组件、类型与存储键均使用 `fit` 前缀。
> 复用规则见 [`.github/skills/short-routes/SKILL.md`](../.github/skills/short-routes/SKILL.md)。
>
> 2026-12 更新：动作库已从 5 个手写动作扩展为「1,324 条开源目录 + 5 个手写动作」。
> 目录由 `data/fit/exercises.json` 在构建期生成（`scripts/build-fit-catalog.mjs`），
> 只使用 MIT 许可的动作数据与中文说明；Gym visual 的图片/动图未获授权，不接入。

## 1. 本期目标

交付一个可用的 Fit 垂直切片：

1. 动作库：1,324 条数据集动作 + 5 个手写动作，部位/器械/难度筛选、搜索、分页与详情。
2. 训练模板：选择动作、组数、次数/时长、休息、自动计数开关，支持新建、编辑、删除。
3. 训练日程：单次/每周重复，月历展示与删除。
4. 实时训练：左侧参考演示（深蹲/平板为带阶段高亮的 SVG 骨架，其余动作为模式示意）+ 右侧摄像头画面；本地 MediaPipe Pose Landmarker Lite 推理、骨骼叠加、识别自检。
5. 自动记录：深蹲自动计数 + 质量指标 + 语音提示；平板支撑自动计时；其余动作手动记录。
6. 训练记录：每组结果、质量、反馈事件、训练报告、历史列表。
7. 设置与隐私：语音开关/语速、镜像、骨骼开关、本地数据清理、隐私说明。
8. 跟练（L1）：3 套内置课程、全屏播放器、3-2-1 入场、倒计时、自动切换、暂停/跳过/回退、语音提示与跟练记录。
9. 跟练摄像头（L2 首版）：开始前可选开启摄像头；深蹲显示有效次数、平板支撑显示有效保持时间，其余动作按时间推进。

## 2. 技术方案

| 层 | 方案 |
|---|---|
| 页面 | `app/fit/**`，服务端页面 + 客户端交互组件 |
| 状态 | React Context + `localStorage`（`cicada-fit-v1`） |
| 姿态推理 | `@mediapipe/tasks-vision@1.2.3` + `workers/fit-pose.worker.ts` |
| 推理设备 | 默认请求 GPU delegate，初始化失败自动回退 CPU/WASM |
| 帧调度 | `requestVideoFrameCallback` 优先，回退 `requestAnimationFrame + currentTime` 去重 |
| 并发 | 单帧推理 + latest-frame-wins；camera generation 丢弃迟到结果 |
| 主人体选取 | 多人入镜时按 11/12/23/24/25/26/27/28 的可见度选最清晰的人 |
| 参考演示 | 程序化 SVG 骨架（`components/fit/reference-pose.tsx`）：深蹲用两段式 IK 解算，平板画肩-髆-踝对齐线 |
| 评估 | 主线程轻量规则：几何特征 + 动作状态机 + 可评估性 Gate |
| 语音 | `speechSynthesis`，冷却 + 去重 + 文字 fallback |
| 数据 | 模板 / 日程 / 记录 / 设置本地持久化，不上传视频与逐帧骨骼 |

### 2.1 目录

```text
app/fit/
  layout.tsx                 # 模块外壳与本地数据 Provider
  page.tsx                   # 总览
  exercises/page.tsx         # 动作库
  exercises/[id]/page.tsx    # 动作详情
  follow/page.tsx            # 跟练课程列表
  follow/[id]/page.tsx       # 跟练播放器
  workouts/page.tsx          # 模板列表
  workouts/new/page.tsx      # 新建模板
  workouts/[id]/page.tsx     # 编辑模板
  calendar/page.tsx          # 日程
  train/page.tsx             # 实时训练入口
  history/page.tsx           # 历史
  history/[id]/page.tsx      # 报告
  settings/page.tsx          # 设置
components/fit/
  fit-nav.tsx                # 模块导航（桌面侧栏 / 手机底部 tab）
  fit-focus.tsx              # 训练进行中隐藏底部 tab 的焦点态
  fit-data-provider.tsx
  fit-dashboard.tsx
  exercise-card.tsx
  exercise-picker.tsx        # 目录动作的搜索/筛选选择器
  follow-launcher.tsx        # 跟练课程卡片
  follow-player.tsx          # 全屏跟练播放器
  workout-builder.tsx
  schedule-calendar.tsx
  training-launcher.tsx
  live-trainer.tsx           # 训练台：左参考 / 右实时
  reference-pose.tsx         # SVG 参考骨架演示
  session-report.tsx
lib/fit/
  types.ts
  curated.ts                 # 5 个手写动作（稳定 id，覆盖层）
  exercises.ts               # 目录 + 手写动作合并、标签、筛选
  catalog-steps.ts           # 详情页按需读取分步说明
  catalog/
    index.json               # 构建期生成，列表/筛选
    steps.json               # 构建期生成，详情页
    meta.json                # 数据源版本
    names.zh.json            # 中文名覆盖表
  programs.ts                # 内置跟练课程与时间轴
  date.ts
  store.ts
  training.ts
  metrics.ts
  voice.ts
  engine/
    pose.ts
    geometry.ts
    squat.ts
    plank.ts
    feedback.ts
    index.ts
  pose/
    types.ts
    runtime.ts
workers/fit-pose.worker.ts
```

### 2.2 数据模型（本地）

- `WorkoutTemplate { id, name, description, items[], createdAt, updatedAt }`
- `WorkoutItem { id, exerciseId, sets, targetReps?, targetDuration?, restSeconds, aiEnabled }`
- `ScheduleEntry { id, templateId, startDate, repeat: none|weekly, weekdays[], endDate?, createdAt }`
- `SessionRecord { id, startedAt, endedAt, durationMs, title, templateId?, sets[], totalReps, totalHoldMs, avgQuality, source }`
- `SetResult { id, exerciseId, setNumber, target, actual, unit, quality, coverage, durationMs, restMs, metrics, feedback[] }`
- `FitSettings { voiceEnabled, voiceRate, mirror, showSkeleton, lastDeviceId }`

### 2.3 识别边界

- 仅深蹲与平板支撑能自动记录；其余动作在 UI 上标为「手动记录」，不得暗示已支持自动识别。
- 深蹲：侧面视角优先，膝角、躯干前倾、下蹲幅度；正面视角只做左右对称提示。
- 平板支撑：侧面视角，肩-髋-踝连线与髋部偏移；不足 165° 进入告警并暂停有效计时。
- 多人或关键点缺失：输出 `NOT_ASSESSABLE` / `TRACKING_LOST`，不计数、不评分。
- 低置信度不强行给分；质量分只在可评估指标覆盖率足够时输出。
- 训练记录保存识别快照（动作规则版本、模型版本、delegate、引擎版本）以便解释历史。

### 2.4 文案口径

模块内文案统一用用户语言，不使用内部流程与营销词：

| 不用 | 用 |
|---|---|
| AI 支持 / AI 辅助 / 本地推理 | 自动计数 / 自动计时 / 本机处理 |
| 仅演示 / 未通过验收 / AI 评估已开放 | 手动记录 / 暂不支持自动识别 |
| 可评估 / 指标覆盖率 / 推理耗时 | 识别状态 / 识别覆盖 / 识别耗时 |
| AI 评估快照 / 推理后端 | 识别环境 / 运算方式 |

- 页面不叠加装饰性英文小标题（如 `START TRAINING`、`SESSION REPORT`），侧栏只保留 `FITNESS` 标识。
- 不写夹带口号的对偶句标题；说明文字直说能做什么、不能做什么。

### 2.5 训练页布局

训练页进入后自动进入**专注模式**：隐藏站点顶栏、页脚与模块侧栏（`html[data-fit-focus="true"]` + `FitShell`），只留训练相关的内容；返回或结束训练即恢复。

桌面为左右两栏，手机自动改为上下堆叠（摄像头在上、示范在下）：

| 区域 | 内容 |
|---|---|
| 顶部条 | 动作/模板名、第几组、目标次数或时长、已完成组数、进度条、结束训练 |
| 左：参考动作 | 深蹲/平板为 SVG 骨架循环演示 + 阶段条；其余动作为矢量模式示意（循环播放） |
| 右：我的画面 | 摄像头视频（桌面 4:3、手机 3:4）+ 骨骼叠加 + 画面内 HUD |
| 指标条 | 当前次数/有效保持、动作阶段、动作质量、识别（状态 + 人数/关键点/覆盖） |
| 辅助行 | 识别不到人时的具体提示、实时反馈、已完成组胶囊 |

不再常驻展示：隐私说明卡、模型加载说明、已完成列表卡、独立识别自检卡（改为指标条内一行）。

识别提示是调试与用户引导的共用出口：人数为 0 时直接提示「没看到人：退后一点，让全身和脚都进入画面」，其余无法识别的情况展示引擎给出的具体原因；摄像头回退到默认设备时也会常驻一条提示。

### 2.6 移动端体验

- 手机为默认训练设备：双栏布局在手机上变成单列，摄像头画面在上、参考示范在下，视频内 HUD 与固定底部控制条不变。
- 专注模式在手机上同样生效：隐藏站点顶栏与底部 footer，训练页只占一屏。
- 主要按钮 ≥44px；训练控制使用 `h-12`，次要操作在手机端隐藏或改为横向快捷入口。
- 不叠加第二个横向 header：桌面端使用左侧工作台侧栏，手机端使用底部 tab bar；训练页隐藏模块 tab bar，让训练控制条独占底部。
- 页面容器为固定底栏预留 `pb-24`，站点外壳为模块 tab bar 预留安全区空间。
- 摄像头失败时保留“手动开始”路径，手动模式不依赖摄像头。
- 详情与验收清单见 [`.github/skills/mobile-first-ui/SKILL.md`](../.github/skills/mobile-first-ui/SKILL.md)。

### 2.7 动作目录（只读内容包）

- 数据源：`data/fit/exercises.json`，来自 exercises-dataset 的 1,324 条记录，裁剪到 zh/en 两种语言，MIT 许可。
- 生成：`scripts/build-fit-catalog.mjs` 输出 `lib/fit/catalog/index.json`（列表/筛选）、`steps.json`（详情按需）、`meta.json`；`predev` / `prebuild` / `pretest` 自动执行。
- 手写动作：`lib/fit/curated.ts` 的 5 条保留稳定 id，与目录按 id 合并；旧 localStorage 不需要迁移。
- 类型：`ExerciseId` 放宽为 string；`Exercise` 增加 `bodyPart`、`datasetId`、`curated`、可选 `difficulty` 与可选 `media`。
- 能力：目录动作一律 `manual`；只有手写动作里通过验收的 `squat` / `plank` 标 `supported`。
- 媒体：`Exercise.media` 是预留槽位；Gym visual 的图片/GIF 未获授权，不接入。自产视频可按 `data/fit/media.json` 挂到数据集 id，构建时并入目录，`ExerciseDemo` 会优先播放视频。
- 示范：`lib/fit/pattern.ts` 定义 9 种自产矢量动作模式（蹲起、髋铰链、弓步、推、拉、弯举、手臂上举、开合、平板），由 `PatternDemo` 循环播放；深蹲/平板复用带阶段高亮的 SVG 骨架。模式按动作名保守分类，未分类动作显示占位。
- 中文名：`names.zh.json` 覆盖表，缺失时回退英文名。

### 2.8 跟练（L1）

- 课程：`lib/fit/programs.ts` 内置 3 套（晨间唤醒、下肢力量、核心稳定），每套由 `work` / `rest` 段组成，按时间线性推进。
- 页面：`/fit/follow` 课程列表，`/fit/follow/[id]` 全屏播放器；总览和训练页都有入口。
- 播放器：3-2-1 入场、大倒计时、当前/下一个动作、自动切换、暂停/继续、上一个/跳过、结束保存；切到后台自动暂停，申请屏幕常亮。
- 摄像头（L2 首版）：开始前可选「开启摄像头跟练」或「不用摄像头，直接开始」；画面右下角是小自拍窗，深蹲按有效次数、平板支撑按有效保持时间计数，其他动作仍按时间推进。识别失败会提示并允许手动开始，不影响跟练。
- 记录：`SessionRecord.source = "follow"`，`programId` 指向课程；每个 `work` 段写一条 `SetResult`（有摄像头计数的动作按次数/有效保持，其余按时长），历史与报告直接复用。
- 边界：摄像头只对深蹲/平板启用，其他动作不假装能判定；段完成仍由时间轴驱动，不做“喝彩”通关判定，L2 的评分与更多动作后续接入。

## 3. 实施阶段

| 阶段 | 内容 | 验收 |
|---|---|---|
| P0 | 类型、动作库、日期工具、本地 Store | 页面可读取/写入模板 |
| P1 | Worker + 运行时 + 评估器 + 单测 | 摄像头可用，深蹲回放计数正确 |
| P2 | 实时训练页与组/休息流程 | 完成一次训练并生成记录 |
| P3 | 动作库/模板/日历/历史/设置页面 | 全流程可点通 |
| P4 | 首页入口、文档、测试与构建 | `pnpm test` / `pnpm build` 通过 |
| P5 | 训练页双栏（左参考/右实时）、识别自检、GPU 优先与加载看门狗 | 合成摄像头流下端到端识别正常（见第 6 节） |
| P6 | 1,324 条动作目录、分页/筛选、详情中文步骤、9 种矢量模式示意、模板与自由训练选择器 | `pnpm test` / `pnpm build` 通过，目录页与详情页可访问 |
| P7 | 跟练课程列表、全屏播放器、暂停/跳过、跟练记录 | `pnpm test` / `pnpm build` 通过，完成一次跟练可在记录页看到 |
| P8 | 跟练摄像头首版：深蹲有效次数、平板有效保持、自拍窗与识别状态 | 摄像头可用时显示有效计数，失败可退回手动跟练 |

## 4. 不在本期范围

- 服务端实时视频推理、GPU 推理节点。
- 登录用户云端同步（当前仓库不改 Prisma / cicadar-api 表结构）。
- Gym visual 的图片/GIF（版权未获授权）、实拍演示视频与逐帧标准动作序列（当前用自产矢量模式示意代替，不是实拍）。
- 跟练的其余动作摄像头判定与“喝彩”评分（当前只对深蹲/平板计数）；L1/L2 首版按时间推进。
- 俯卧撑/弓步蹲/开合跳的自动计数（逐个补评估器并通过验证后再开放）。
- 完整离线 PWA 冷启动、跨设备同步、后台运行。

## 5. 已知限制

- 本地数据只存在当前浏览器；清除站点数据会丢失模板与记录。
- 数据集没有中文动作名；当前显示英文名，中文名通过 `names.zh.json` 逐步补。
- 模式示意只表达动作轨迹，器械与细节以分步说明为准；约 650 条未分类动作没有示范。
- 训练台对深蹲/平板提供带阶段高亮的骨架，其余动作使用模式示意或占位。
- L1 跟练按时间推进，刷新页面会丢失当前进度；切到后台会自动暂停。
- 摄像头只对深蹲/平板启用了评估器；模型首次加载需要网络，超时或失败时会退回手动跟练。
- 根布局读取 locale cookie，所有路由目前按请求渲染；`generateStaticParams` 不会产出静态 HTML。要做全站静态化，需要先改 locale 的读取方式。
- MediaPipe 模型与 WASM 首次加载需要网络（当前指向 jsdelivr 与 Google Storage）；生产建议自托管并锁定版本。
- 模型加载失败或超时（25 秒）时训练页会提示，并保留「不使用摄像头，手动开始」出口。
- GPU delegate 依赖浏览器 WebGL；不可用时回退 CPU，帧率明显下降。
- 单目 2D 姿态无法做医学级测量；所有指标只作为训练辅助。
- iOS Safari 后台挂起会中断训练，返回后需重新校准摄像头。

## 6. 验收与验证

### 6.1 单测与构建

```bash
pnpm exec tsc --noEmit
pnpm test --run
pnpm build
```

### 6.2 无真机摄像头的识别验证

浏览器自动化里用合成的摄像头流跑通整条链路（无需真实硬件）：

1. 在页面加载前用 `page.addInitScript` 覆盖 `navigator.mediaDevices.getUserMedia`，返回 `canvas.captureStream(24)`。
2. 在 canvas 上循环画一个简笔人形（粗线条躯干/四肢 + 头部圆），做上下起伏深蹲。
3. 访问 `/fit/train` → 点「开始」→「启动摄像头并开始」。
4. 期望读数：状态从 `连接摄像头 → 模型加载中 → 实时检测`；识别自检显示 `1 人`、`关键点 6/8`、`识别状态 正常`、`识别覆盖 90%`。

注意：页面处于后台标签时 rAF 被浏览器节流，帧率会降到 2–3 FPS，属浏览器行为，不代表真实性能。

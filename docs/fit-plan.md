# 健身训练模块实施计划（cicada Fit · `/fit`）

> 参考 `ai-fitness-implementation-plan.md`，并按本仓库现状调整：站点是 Next.js 16 + React 19 + Tailwind 4，
> 登录与业务数据由外部 cicadar-api 维护，本仓库不直接新增 Prisma 表。因此首版采用 **local-first** 方式，
> 训练数据、模板、日程与设置保存在浏览器本地（`localStorage`），摄像头画面与姿态推理完全留在设备上。
>
> 命名约定：公开路由统一使用短路径。本模块使用 `/fit`，目录、组件、类型与存储键均使用 `fit` 前缀。
> 复用规则见 [`.github/skills/short-routes/SKILL.md`](../.github/skills/short-routes/SKILL.md)。

## 1. 本期目标

交付一个可用的 Fit 垂直切片：

1. 动作库：5 个动作（深蹲、平板支撑、俯卧撑、弓步蹲、开合跳），分类/筛选/详情。
2. 训练模板：选择动作、组数、次数/时长、休息、自动计数开关，支持新建、编辑、删除。
3. 训练日程：单次/每周重复，月历展示与删除。
4. 实时训练：左侧参考骨架演示 + 右侧摄像头画面；本地 MediaPipe Pose Landmarker Lite 推理、骨骼叠加、识别自检。
5. 自动记录：深蹲自动计数 + 质量指标 + 语音提示；平板支撑自动计时；其余动作手动记录。
6. 训练记录：每组结果、质量、反馈事件、训练报告、历史列表。
7. 设置与隐私：语音开关/语速、镜像、骨骼开关、本地数据清理、隐私说明。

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
  workout-builder.tsx
  schedule-calendar.tsx
  training-launcher.tsx
  live-trainer.tsx           # 训练台：左参考 / 右实时
  reference-pose.tsx         # SVG 参考骨架演示
  session-report.tsx
lib/fit/
  types.ts
  exercises.ts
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

桌面为左右两栏，手机自动改为上下堆叠（摄像头在上、示范在下）：

| 区域 | 内容 |
|---|---|
| 左：参考动作 | SVG 骨架循环演示 + 阶段条（跟随实时识别到的阶段高亮）+ 动作要点 |
| 右：我的画面 | 摄像头视频 + 骨骼叠加 + 画面内 HUD（组数/阶段/次数或计时/质量） |
| 下方 | 识别自检（画面人数、关键点 n/8、动作阶段、质量、识别覆盖）、已完成组、隐私说明 |

识别自检是调试与用户引导的共用出口：人数为 0 时提示「退后一点，让全身和脚都进入画面」，关键点不足 6/8 时变黄提醒。

### 2.6 移动端体验

- 手机为默认训练设备：双栏布局在手机上变成单列，摄像头画面在上、参考示范在下，视频内 HUD 与固定底部控制条不变。
- 主要按钮 ≥44px；训练控制使用 `h-12`，次要操作在手机端隐藏或改为横向快捷入口。
- 不叠加第二个横向 header：桌面端使用左侧工作台侧栏，手机端使用底部 tab bar；训练页隐藏模块 tab bar，让训练控制条独占底部。
- 页面容器为固定底栏预留 `pb-24`，站点外壳为模块 tab bar 预留安全区空间。
- 摄像头失败时保留“手动开始”路径，手动模式不依赖摄像头。
- 详情与验收清单见 [`.github/skills/mobile-first-ui/SKILL.md`](../.github/skills/mobile-first-ui/SKILL.md)。

## 3. 实施阶段

| 阶段 | 内容 | 验收 |
|---|---|---|
| P0 | 类型、动作库、日期工具、本地 Store | 页面可读取/写入模板 |
| P1 | Worker + 运行时 + 评估器 + 单测 | 摄像头可用，深蹲回放计数正确 |
| P2 | 实时训练页与组/休息流程 | 完成一次训练并生成记录 |
| P3 | 动作库/模板/日历/历史/设置页面 | 全流程可点通 |
| P4 | 首页入口、文档、测试与构建 | `pnpm test` / `pnpm build` 通过 |
| P5 | 训练页双栏（左参考/右实时）、识别自检、GPU 优先与加载看门狗 | 合成摄像头流下端到端识别正常（见第 6 节） |

## 4. 不在本期范围

- 服务端实时视频推理、GPU 推理节点。
- 登录用户云端同步（当前仓库不改 Prisma / cicadar-api 表结构）。
- 实拍演示视频与逐帧标准动作序列（当前用程序化 SVG 骨架代替，后续可换成实拍）。
- 俯卧撑/弓步蹲/开合跳的自动计数（逐个补评估器并通过验证后再开放）。
- 完整离线 PWA 冷启动、跨设备同步、后台运行。

## 5. 已知限制

- 本地数据只存在当前浏览器；清除站点数据会丢失模板与记录。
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

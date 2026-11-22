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
2. 训练模板：选择动作、组数、次数/时长、休息、AI 开关，支持新建、编辑、删除。
3. 训练日程：单次/每周重复，月历展示与删除。
4. 实时训练：摄像头授权、本地 MediaPipe Pose Landmarker Lite 推理、骨骼叠加、可评估性判断。
5. AI 动作评估：深蹲有效计数 + 质量指标 + 语音纠错；平板支撑有效保持计时；其余动作仅演示/手动。
6. 训练记录：每组结果、质量、反馈事件、训练报告、历史列表。
7. 设置与隐私：语音开关/语速、镜像、骨骼开关、本地数据清理、隐私说明。

## 2. 技术方案

| 层 | 方案 |
|---|---|
| 页面 | `app/fit/**`，服务端页面 + 客户端交互组件 |
| 状态 | React Context + `localStorage`（`cicada-fit-v1`） |
| 姿态推理 | `@mediapipe/tasks-vision@1.2.3` + `workers/fit-pose.worker.ts` |
| 帧调度 | `requestVideoFrameCallback` 优先，回退 `requestAnimationFrame + currentTime` 去重 |
| 并发 | 单帧推理 + latest-frame-wins；camera generation 丢弃迟到结果 |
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
  fit-nav.tsx
  fit-data-provider.tsx
  exercise-card.tsx
  workout-builder.tsx
  schedule-calendar.tsx
  training-launcher.tsx
  live-trainer.tsx
  session-report.tsx
lib/fit/
  types.ts
  exercises.ts
  date.ts
  store.ts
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

### 2.3 AI 边界

- 仅深蹲与平板支撑标记为 `AI 支持`；其余动作展示“仅演示/手动计数”，不得显示为 AI 已支持。
- 深蹲：侧面视角优先，膝角、躯干前倾、下蹲幅度；正面视角只做左右对称提示。
- 平板支撑：侧面视角，肩-髋-踝连线与髋部偏移；不足 165° 进入告警并暂停有效计时。
- 多人或关键点缺失：输出 `NOT_ASSESSABLE` / `TRACKING_LOST`，不计数、不评分。
- 低置信度不强行给分；质量分只在可评估指标覆盖率足够时输出。
- 训练记录保存评估快照（动作规则版本、模型版本、delegate、引擎版本）以便解释历史。

### 2.4 移动端体验

- 手机为默认训练设备：训练页使用竖屏视频区域、视频内 HUD 和固定底部控制条。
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

## 4. 不在本期范围

- 服务端实时视频推理、GPU 推理节点。
- 登录用户云端同步（当前仓库不改 Prisma / cicadar-api 表结构）。
- 标准演示视频与参考骨骼序列（需要素材与专业审核）。
- 俯卧撑/弓步蹲/开合跳的 AI 评估（逐个通过验收后再开放）。
- 完整离线 PWA 冷启动、跨设备同步、后台运行。

## 5. 已知限制

- 本地数据只存在当前浏览器；清除站点数据会丢失模板与记录。
- MediaPipe 模型与 WASM 首次加载需要网络；生产环境建议自托管并锁定版本。
- 单目 2D 姿态无法做医学级测量；所有指标只作为训练辅助。
- iOS Safari 后台挂起会中断训练，返回后需重新校准摄像头。

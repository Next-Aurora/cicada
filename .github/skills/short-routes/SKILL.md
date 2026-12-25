---
name: short-routes
description: 本仓库的短路径命名约定。新增功能模块、页面路由或重命名现有模块时使用，确保 URL、目录、组件、类型和存储键保持简短、稳定、可复用。
---

# 短路径与模块命名约定

本仓库面向普通用户的功能入口使用**短路径**。目标不是最短，而是“短且无歧义”，并让 URL、代码目录和持久化键保持一致，减少后续迁移成本。

## 1. 核心规则

1. **公开路由 ≤ 4 个字符**（单段），使用小写字母。
2. 不使用驼峰、连字符或下划线作为一级入口：
   - ✅ `/fit`、`/play`、`/g`、`/guides`
   - ❌ `/fitness`、`/workoutBuilder`、`/workout-builder`
3. 一级入口保持稳定；子页面再表达语义：
   - ✅ `/fit/train`、`/fit/history`、`/fit/exercises`
4. 一个模块只保留一个公开入口；不要同时暴露 `/fit` 和 `/fitness`。
5. 已发布的入口若必须重命名，保留旧路径重定向到新路径，并记录迁移。

## 2. 本仓库已使用的入口

| 路径 | 模块 | 说明 |
|---|---|---|
| `/fit` | 健身训练 | 动作库、模板、日程、实时训练、记录 |
| `/diet` | 命途减肥 | 今日食签；公开入口 `diet.cicadar.cn` |
| `/play` | 本地播放器 | 视频/字幕小工具 |
| `/guides` | 旅行攻略 | 攻略列表 |
| `/g/[slug]` | 攻略详情 | 单篇攻略 |
| `/login`、`/register` | 账号 | 认证 |

新增模块时先查上表，避免语义冲突或重复入口。

## 3. 代码目录与路由对齐

路由段与模块目录使用同一个短名：

```text
app/fit/**                 # 路由
components/fit/**          # 模块组件
lib/fit/**                 # 类型、引擎、存储
workers/fit-*.worker.ts    # Worker（模块前缀）
```

约定：

- 组件文件使用 `fit-` 前缀时保持可读，例如 `fit-nav.tsx`、`fit-data-provider.tsx`。
- 类型与函数使用 `Fit` 前缀，例如 `FitData`、`FitSettings`、`useFitData`。
- 存储键使用 `cicada-<module>-v1`，例如 `cicada-fit-v1`。
- 引擎/协议版本使用 `<module>-engine/x.y.z`，例如 `fit-engine/0.1.0`。

## 4. 新增模块检查清单

- [ ] 一级路径 ≤ 4 字符、小写、无歧义。
- [ ] 路由目录、组件目录、lib 目录同名。
- [ ] 组件/类型/存储键使用一致的模块前缀。
- [ ] 模块内所有链接使用新短路径，不残留旧长路径。
- [ ] 在本文“已使用入口”表登记。
- [ ] 若替换旧路径，添加重定向并在文档说明。
- [ ] 更新 `docs/<module>-plan.md` 或对应模块文档。

## 5. 反例与修正

| 反例 | 问题 | 修正 |
|---|---|---|
| `/fitness` | 一级路径偏长 | `/fit` |
| `/workout-builder` | 连字符、语义过细 | `/fit/workouts/new` |
| `/fit` 页面内部链接仍写 `/fitness` | 入口不一致，旧链接失效 | 统一替换为 `/fit` |
| 组件名 `FitnessDataProvider` + 路径 `lib/fit` | 命名不一致 | `FitDataProvider` + `lib/fit` |
| 存储键 `cicada-fitness-v1` | 与模块短名不一致 | `cicada-fit-v1` |

## 6. 何时不要用短路径

- 需要保留外部已发布链接且无法重定向时，先保留旧路径并标记废弃。
- 路径会产生明显歧义时（例如单字母可能与用户、通用变量混淆），优先可读性。
- 静态资源、API 版本路径（如 `/api/fit/v1`）按接口规范处理，不受一级入口长度限制。

## 7. 相关 skill

- 移动端布局与触控规范见 [`.github/skills/mobile-first-ui/SKILL.md`](../mobile-first-ui/SKILL.md)。

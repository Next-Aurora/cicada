# 命途减肥模块实施计划（Destiny Diet · `diet.cicadar.cn`）

> 按本仓库现状落地：站点是 Next.js 16 + React 19 + Tailwind 4，根目录 `app/`，**不**改成 `src/`。
> 登录走 Better Auth；业务表若出现，放在 cicadar-api 的 MySQL，本仓不新增 Prisma 迁移。
> 公开入口是子域名 `diet.cicadar.cn`，站内路由 `/diet`。命名对齐 [short-routes](../.github/skills/short-routes/SKILL.md)。

## 已定边界

| 项         | 决定                                                           |
| ---------- | -------------------------------------------------------------- |
| 入口       | `https://diet.cicadar.cn`                                      |
| 出生信息   | 不强制、第一期不入库；页面说明补全后更贴合个人节奏             |
| LLM        | DeepSeek；配了 `DESTINY_DIET_LLM_API_KEY` 就调用，失败回兜底库 |
| 第一期范围 | 今日食签 + 兜底库 + LLM 改写                                   |
| 第二期范围 | 今日页打卡 + 快捷链接；邮件催打卡仍不做                        |
| 第三期范围 | 可选出生信息；不填仍用通用签                                   |
| 第四期范围 | 饭局合盘；发起方登录，搭子免注册                               |
| 第五期范围 | 公开分享短链与 OG 海报；卡片不含身份信息                       |
| 第六期范围 | 登录后删除命盘 / 打卡 / 合盘；主站账号保留                     |
| 第七期范围 | 今日签结合打卡摘要；合盘分工可受控改写                         |
| 第八期范围 | 出签事件观测；fallback 过高或过慢时收紧到缓存 / 兜底           |

## 1. 第一期目标

1. 子域名打开即今日食签；主站首页有入口卡。
2. 未登录、未填出生信息也能出签。
3. 场景可切换：今日节奏、午茶、正餐、救场。
4. 同一天同一场景，兜底底稿稳定；有密钥时由 DeepSeek 改写文案。
5. 备注先做高危词预检，命中只出关怀卡。
6. 兜底库结构与合规扫描进入 `pnpm test`。
7. 页脚保留非医疗声明；品牌仍只在顶栏。

第一期不建库、不做打卡 / 合盘 / 分享海报 / 删号。

## 2. 技术方案

| 层          | 方案                                                                              |
| ----------- | --------------------------------------------------------------------------------- |
| 子域名      | 根目录 `proxy.ts`：`diet.cicadar.cn` / `diet.localhost` 的 `/` rewrite 到 `/diet` |
| 页面        | `app/diet/**`，`components/diet/**`，`lib/diet/**`                                |
| 出签        | `POST /api/diet/readings/today`                                                   |
| 底稿        | `data/diet/fallback-library/*.json`                                               |
| 模型        | DeepSeek OpenAI 兼容接口，默认 `https://api.deepseek.com`，模型 `deepseek-flash`  |
| 登录 Cookie | 生产设置 `AUTH_COOKIE_DOMAIN=.cicadar.cn`，语言 Cookie 同步跨子域                 |
| 数据        | 第一期无 MySQL 表；进程内短缓存，避免同一天同一场景反复打模型                     |

出签顺序：

1. 备注 `checkPreSafety`
2. 按本地日期、节气、日干、场景从兜底库取结构化底稿
3. 有密钥则限时调用 DeepSeek 改写
4. Schema 校验 + 合规扫描；soften 时做一次确定性改写
5. 失败则返回兜底签

## 3. 目录

```text
proxy.ts
app/diet/layout.tsx
app/diet/page.tsx
app/api/diet/readings/today/route.ts
components/diet/diet-today.tsx
lib/diet/**
data/diet/fallback-library/cards.json
data/diet/__fixtures__/sample-invalid.json
docs/diet-plan.md
```

主站访问 `/diet` 时 308 到子域名。子域名上的 `/login`、`/register`、`/api/auth` 仍可用。

## 4. 环境变量

```env
NEXT_PUBLIC_DIET_HOST=diet.cicadar.cn
AUTH_COOKIE_DOMAIN=.cicadar.cn
AUTH_TRUSTED_ORIGINS=https://diet.cicadar.cn
DESTINY_DIET_ENABLED=true
DESTINY_DIET_LLM_API_KEY=
DESTINY_DIET_LLM_BASE_URL=https://api.deepseek.com
DESTINY_DIET_LLM_MODEL=deepseek-flash
DESTINY_DIET_LLM_TIMEOUT_MS=8000
DESTINY_USER_TOKEN_SALT=
ACTION_TOKEN_SECRET=
DESTINY_PROFILE_KEY=
```

本地可把 `NEXT_PUBLIC_DIET_HOST` 设为 `diet.localhost`，用 `http://diet.localhost:3000` 打开。未设子域名时，仍可用主站 `/diet` 调试。

`DESTINY_DIET_LLM_TIMEOUT_MS` 默认 8000。过短会几乎总是回兜底，模型等于没接上。

## 5. 后续阶段

依赖：第三期依赖第一期抽签键；第四、五期依赖 cicadar-api 表；第七期依赖个人特征与合规闭环。第二期不依赖出生信息。

### 第二期：免登录打卡

- 今日页可按 `lunch|tea|evening|ad_hoc` 打卡，动作为 `kept|overate|no_bloating|skipped`
- 未登录用 HttpOnly Cookie `diet_guest`；登录后用 `user.id` 经 HMAC 得到 `user_token`
- 站点 BFF：`GET/POST /api/diet/checkin`，`POST /api/diet/checkin/quick/link`
- 页面 `/diet/checkin/quick`（子域名 `/checkin/quick`）
- `GET /api/diet/checkin/quick` 只读验签预检，零写库；用户确认后 `POST /api/diet/checkin/quick/confirm`
- 表 `diet_checkins` 放 cicadar-api，唯一键 `user_token + checkin_date + window_slot`
- 防止邮件安全扫描器打开链接就写库
- 邮件催打卡仍不做；今日页可复制快捷链接

### 第三期：可选出生信息

- 说明升级为可跳过表单；登录后才能保存
- 主站 `user.id` 经 HMAC 得到模块内 `user_token`
- 站点加密后写入 `diet_profiles`，接口只回五行桶和是否已保存
- 出生日期必填，时辰可选；无时辰按三柱
- 五行桶按出生当日日干映射到木火土金水
- 未填的人继续用第一期通用签
- 抽签键扩到日干 + 五行桶 + 场景；LLM 只拿五行桶，不拿出生原文

### 第四期：饭局合盘

- 登录用户建局，每天最多 10 局，邀请码 8 位，48 小时过期
- 搭子免注册加入；`GET` 只预览，提交出生月份和心情后才写库
- 发起方快照只留五行桶；合盘文案先走确定性模板
- 会话行锁、结果主键、短期 HttpOnly Cookie 认领局后打卡
- 页面 `/diet/buddy/[code]`（子域名 `/buddy/[code]`）

### 第五期：公开分享

- 抽出食签后可手动生成公开卡；关怀卡不分享
- `diet_share_cards` 不带 `user_token`、出生信息或五行桶
- 短链 `/diet/s/[id]`（子域名 `/s/[id]`）+ OG 海报 `/api/diet/og?sid=`
- 创建短链和出海报的限流计数放 MySQL
- 过期分享卡、合盘由 API 后台任务分批清理

### 第六期：彻底删号

- 登录并确认后，事务内清理命盘 / 打卡 / 合盘
- 登录 HMAC 只作查找键，删号后换成新的随机模块 token
- 审计只留范围与时间
- 主站账号保留，不在本期删除

### 第七期：LLM 加深

- 登录用户的今日签可带近 7 日打卡摘要和五行桶；不传出生日期、主站账号或 `user_token`
- 未登录或没有打卡时，仍按原来的通用改写
- 搭子加入后先出确定性合盘底稿，有密钥再改写分工、约定和收尾
- 合盘改写只拿场景、发起方五行桶、搭子月份和心情
- 今日签缓存键加上打卡摘要指纹
- 继续走缓存 → 受控生成 → Schema → 合规 → 兜底

### 第八期：观测

- 今日签事件只带 `user_token` / `scene_tag` / `source`
- 库中另存耗时和是否尝试过模型，只用于窗口判断，不回给页面
- fallback 占比过高或生成过慢时，今日签和合盘改写收紧到缓存 / 兜底
- 收紧期间不再把强制兜底算进 fallback 占比，窗口恢复后自动重新允许改写
- 不做 OTel，不加看板或告警邮件

## 6. 第一期验收

- [ ] `diet.cicadar.cn` 打开即今日食签，主站入口可到达
- [ ] 未填出生信息也能出签，并看到精准度说明
- [ ] 切换场景会换签；同一天同一场景底稿稳定
- [ ] 高危备注只出关怀卡
- [ ] 有 DeepSeek 密钥时走改写，失败回兜底
- [ ] 兜底库测试能拦住违规样本
- [ ] 页脚保留非医疗声明

## 7. 第二期验收

- [ ] 今日页可打卡，刷新后仍能看到本时段结果
- [ ] 未登录可打卡；登录用户身份不暴露主站 `user.id`
- [ ] 今日页可生成并复制快捷链接
- [ ] 打开快捷链接只预览，点选后才写入
- [ ] 子域名 `/checkin/quick` 能打开同一页
- [ ] `diet_checkins` 按人、日、时段唯一，重复确认会覆盖

## 8. 第三期验收

- [ ] 未登录仍可抽签打卡，保存出生信息需登录
- [ ] 表单可跳过；不填继续出通用签
- [ ] 保存后出签键包含五行桶
- [ ] 库中看不到出生日期明文
- [ ] 生产需配置 `DESTINY_PROFILE_KEY`

## 9. 第四期验收

- [ ] 未登录不能建局；登录后可生成邀请链接
- [ ] 打开邀请链接只预览，提交后才加入
- [ ] 同一局重复加入保持幂等；第二人加入会被拒绝
- [ ] 只有发起方或已认领搭子能给这局打卡
- [ ] 子域名 `/buddy/[code]` 能打开同一页

## 10. 第五期验收

- [ ] 抽出食签后可生成短链；关怀卡不能分享
- [ ] 打开短链能看到公开卡，库中没有 `user_token`
- [ ] 分享页带 OG 海报
- [ ] 子域名 `/s/[id]` 能打开同一页
- [ ] 创建短链和出海报超限返回 429

## 11. 第六期验收

- [ ] 未登录不能删号；确认后才删除
- [ ] 删除后命盘、打卡和发起的合盘不可见
- [ ] 同一登录会拿到新的模块 token
- [ ] 审计记录不含 `user_token`
- [ ] 主站账号仍可登录

## 12. 第七期验收

- [ ] 无密钥时今日签和合盘仍出兜底 / 模板
- [ ] 未登录抽签不带打卡摘要
- [ ] 登录且有近 7 日打卡时，缓存键随摘要变化
- [ ] 合盘先出底稿；改写失败或不合规时回模板
- [ ] 模型输入不含出生日期、主站账号或 `user_token`

## 13. 第八期验收

- [ ] 抽出今日签后库中有事件，且不含备注或出生信息
- [ ] 样本不足时不收紧
- [ ] fallback 占比过高或过慢时不再调用模型
- [ ] 窗口恢复后重新允许改写
- [ ] 删号会清掉该模块 token 的出签事件

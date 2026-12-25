# 动作数据快照

站点动作库的只读数据源，来自：

- 仓库：<https://github.com/hasaneyldrm/exercises-dataset>
- 固定版本：`7455efae41b330c265e7cd4b78dfa848e7ce5ebd`
- 许可：**MIT**，仅覆盖动作名称、分类、器械、目标肌群与说明文字。
- **不包含**该数据集的图片与 GIF：它们版权归 Gym visual，本站未获授权，不下载、不入库、不展示。

## 文件

| 文件 | 说明 |
|---|---|
| `exercises.json` | 裁剪后的 1,324 条记录，只保留站点字段与 `zh`/`en` 两种语言 |
| `SOURCE.json` | 上游仓库、commit、许可与条数 |

原始 `exercises.json` 约 17MB（10 种语言）。这里裁剪到约 1.6MB，只留：

```text
id, name, bodyPart, equipment, target, muscleGroup,
secondaryMuscles, steps.zh[], steps.en[]
```

## 生成物

`scripts/build-fit-catalog.mjs` 会把上面的快照转成站点目录：

- `lib/fit/catalog/index.json`：列表/筛选/模板选择用的轻量字段。
- `lib/fit/catalog/steps.json`：详情页按需读取的中英文分步说明。
- `lib/fit/catalog/meta.json`：数据源版本与条数。
- `lib/fit/catalog/names.zh.json`：中文名覆盖表（key 为数据集数字 id）。

## 刷新

```bash
pnpm fit:data      # 按固定 commit 重新拉取并裁剪（需要网络）
pnpm fit:catalog   # 重新生成 lib/fit/catalog/*
```

`pnpm dev`、`pnpm build` 与 `pnpm test` 都会自动重建目录。

## 中文名

上游数据只有英文动作名，没有中文名。`names.zh.json` 是覆盖表：

```json
{
  "0001": "3/4 仰卧起坐",
  "0025": "杠铃卧推"
}
```

没有条目的动作会回退显示英文名；补翻译不需要改代码，重新生成目录即可。

## 自产示范素材

`media.json` 按数据集数字 id 挂接自己拍摄或制作的视频/封面：

```json
{
  "0025": {
    "animation": "/fit/demos/bench-press.mp4",
    "thumbnail": "/fit/demos/bench-press.jpg",
    "attribution": "本站自制"
  }
}
```

- `animation` 必填，可以是 `public/` 下的路径，也可以是 CDN 绝对地址；
- `thumbnail` 可选，用作视频封面；
- 有 `media` 的动作会在详情页和训练台优先播放视频，没有时使用内置的矢量模式示意；
- 素材版权归自己或已获授权后再放进来；构造目录时只校验 `animation` 是非空字符串。

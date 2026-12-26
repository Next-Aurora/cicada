import { readFile } from "node:fs/promises"

const FONT_CANDIDATES = [
  process.env.DESTINY_DIET_OG_FONT?.trim() || "",
  "C:\\Windows\\Fonts\\simhei.ttf",
  "/usr/share/fonts/truetype/noto/NotoSansSC-Regular.otf",
  "/usr/share/fonts/opentype/noto/NotoSansCJKsc-Regular.otf",
  "/usr/share/fonts/noto-cjk/NotoSansCJKsc-Regular.otf",
]

const REMOTE_FONT =
  "https://cdn.jsdelivr.net/gh/notofonts/noto-cjk@main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf"

let cached: ArrayBuffer | null = null

export async function loadDietOgFont() {
  if (cached) return cached

  for (const path of FONT_CANDIDATES) {
    if (!path) continue
    try {
      const buf = await readFile(path)
      cached = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)
      return cached
    } catch {
      // Try the next candidate.
    }
  }

  const response = await fetch(REMOTE_FONT)
  if (!response.ok) {
    throw new Error("OG_FONT_UNAVAILABLE")
  }
  cached = await response.arrayBuffer()
  return cached
}

"use client"

import { useEffect, useMemo, useState } from "react"
import { Check, Database, ShieldCheck, Trash2, Volume2 } from "lucide-react"

import { useFitData } from "@/components/fit/fit-data-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { chineseVoiceAvailable, VoiceCoach } from "@/lib/fit/voice"
import { cn } from "@/lib/utils"

export default function FitSettingsPage() {
  const { data, updateSettings, resetAll } = useFitData()
  const [voiceReady, setVoiceReady] = useState(false)
  const voice = useMemo(() => new VoiceCoach(), [])

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return
    const check = () => setVoiceReady(chineseVoiceAvailable())
    check()
    window.speechSynthesis.addEventListener("voiceschanged", check)
    return () => window.speechSynthesis.removeEventListener("voiceschanged", check)
  }, [])

  const testVoice = () => {
    voice.setEnabled(true)
    voice.setRate(data.settings.voiceRate)
    const ok = voice.speak(`voice-test-${Date.now()}`, "膝盖保持朝向脚尖。", { rate: data.settings.voiceRate })
    if (!ok) setVoiceReady(false)
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-primary text-xs font-semibold tracking-wide">FIT SETTINGS</p>
        <h1 className="font-heading text-foreground mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">设置</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
          语音、镜像与骨骼显示只影响当前设备的训练体验。所有数据保存在本浏览器。
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Volume2 className="text-primary size-4" aria-hidden />
              语音纠正
            </CardTitle>
            <CardDescription>
              使用浏览器 TTS 播报中文提示；不可用时始终显示文字反馈。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ToggleRow
              label="启用语音"
              description="训练时播报经过筛选的动作纠正。"
              checked={data.settings.voiceEnabled}
              onChange={(value) => updateSettings({ voiceEnabled: value })}
            />
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground text-xs">语速</span>
                <span className="text-foreground text-xs font-medium">{data.settings.voiceRate.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.8}
                step={0.1}
                value={data.settings.voiceRate}
                onChange={(event) => updateSettings({ voiceRate: Number(event.target.value) })}
                className="accent-primary mt-2 w-full"
                aria-label="语音语速"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" className="h-10 touch-manipulation rounded-full" onClick={testVoice}>
                测试语音
              </Button>
              <span className={cn("text-xs", voiceReady ? "text-muted-foreground" : "text-amber-600 dark:text-amber-400")}>
                {voiceReady ? "检测到中文语音" : "未检测到中文语音，将只显示文字提示"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="text-primary size-4" aria-hidden />
              画面与隐私
            </CardTitle>
            <CardDescription>镜像只影响显示，不改变模型输入坐标。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ToggleRow
              label="镜像预览"
              description="前置摄像头常见画法；骨骼会同步镜像。"
              checked={data.settings.mirror}
              onChange={(value) => updateSettings({ mirror: value })}
            />
            <ToggleRow
              label="显示骨骼"
              description="关闭后只显示摄像头画面与训练指标。"
              checked={data.settings.showSkeleton}
              onChange={(value) => updateSettings({ showSkeleton: value })}
            />
            <div className="border-primary/20 bg-primary/5 rounded-xl border p-3 text-xs leading-relaxed">
              <p className="text-foreground flex items-center gap-1.5 font-medium">
                <Check className="text-primary size-3.5" aria-hidden />
                视频不离开设备
              </p>
              <p className="text-muted-foreground mt-1">
                推理在浏览器 Worker 内完成。首次加载模型与 WASM 需要网络；不会上传摄像头帧或逐帧骨骼。
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/90 ring-foreground/10 border-0 ring-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="text-primary size-4" aria-hidden />
            本地数据
          </CardTitle>
          <CardDescription>
            {data.templates.length} 个模板 · {data.schedules.length} 条日程 · {data.sessions.length} 条训练记录
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground text-xs leading-relaxed">
            当前版本使用浏览器 localStorage 保存数据。清除站点数据、使用隐私模式或更换设备都会导致记录不可见。
          </p>
          <Button
            variant="destructive"
            size="sm"
            className="h-10 touch-manipulation rounded-full"
            onClick={() => {
              if (window.confirm("清空所有本地健身数据？模板、日程与训练记录都会删除，无法恢复。")) {
                resetAll()
              }
            }}
          >
            <Trash2 className="size-3.5" aria-hidden />
            清空本地数据
          </Button>
        </CardContent>
      </Card>

      <div className="text-muted-foreground border-border/60 bg-muted/20 flex items-start gap-2 rounded-xl border p-3 text-[11px] leading-relaxed">
        <ShieldCheck className="text-primary mt-0.5 size-3.5 shrink-0" aria-hidden />
        AI 输出为动作辅助反馈，不构成医疗建议或伤病诊断。出现疼痛、眩晕或不适时请停止训练并咨询专业人士。
      </div>
    </div>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 touch-manipulation rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted-foreground/30"
        )}
      >
        <span
          className={cn(
            "bg-background absolute top-0.5 size-5 rounded-full shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  )
}

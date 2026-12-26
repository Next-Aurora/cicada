"use client"

import Link from "next/link"
import { useState } from "react"

import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { DietTodayReading } from "@/lib/diet/types"

export function DietShareCreate({ reading }: { reading: DietTodayReading }) {
  const { m } = useI18n()
  const copy = m.diet
  const [shareUrl, setShareUrl] = useState("")
  const [sharePath, setSharePath] = useState("")
  const [message, setMessage] = useState("")
  const [creating, setCreating] = useState(false)
  const [copied, setCopied] = useState(false)

  async function create() {
    setCreating(true)
    setMessage("")
    setCopied(false)
    try {
      const response = await fetch("/api/diet/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneTag: reading.sceneTag,
          dateText: reading.date,
          solarTerm: reading.solarTerm,
          reading: reading.reading,
        }),
      })
      const payload = (await response.json()) as { ok?: boolean; sharePath?: string; message?: string }
      if (!payload.ok || !payload.sharePath) {
        setMessage(payload.message || copy.shareError)
        return
      }
      const absolute = payload.sharePath.startsWith("http")
        ? payload.sharePath
        : `${window.location.origin}${payload.sharePath}`
      setSharePath(payload.sharePath.startsWith("http") ? new URL(payload.sharePath).pathname : payload.sharePath)
      setShareUrl(absolute)
      setMessage(copy.shareCreated)
    } catch {
      setMessage(copy.shareError)
    } finally {
      setCreating(false)
    }
  }

  async function copyLink() {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
    } catch {
      setCopied(false)
      setMessage(copy.copyFailed)
    }
  }

  return (
    <div className="space-y-3">
      <Button type="button" variant="outline" className="h-11 w-full touch-manipulation rounded-full" disabled={creating} onClick={() => void create()}>
        {creating ? copy.shareCreating : copy.shareCreate}
      </Button>
      {shareUrl ? (
        <div className="space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input value={shareUrl} readOnly className="h-11 rounded-xl" />
            <Button type="button" className="h-11 shrink-0 touch-manipulation rounded-full px-4" onClick={() => void copyLink()}>
              {copied ? copy.copied : copy.copyLink}
            </Button>
          </div>
          <Link href={sharePath} className="text-primary text-sm">
            {copy.shareOpen}
          </Link>
        </div>
      ) : null}
      {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
    </div>
  )
}

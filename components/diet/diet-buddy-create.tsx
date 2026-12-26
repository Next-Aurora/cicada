"use client"

import Link from "next/link"
import { useState } from "react"

import { DietBuddyInvite } from "@/components/diet/diet-buddy-invite"
import { useI18n } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DIET_BUDDY_SCENES, type DietBuddyScene } from "@/lib/diet/types"

export function DietBuddyCreate() {
  const { m } = useI18n()
  const copy = m.diet
  const [sceneTag, setSceneTag] = useState<DietBuddyScene>("hotpot")
  const [shareUrl, setShareUrl] = useState("")
  const [sharePath, setSharePath] = useState("")
  const [message, setMessage] = useState("")
  const [creating, setCreating] = useState(false)
  const [copied, setCopied] = useState(false)

  const sceneLabel = {
    hotpot: copy.buddySceneHotpot,
    milk_tea: copy.buddySceneMilkTea,
    bbq: copy.buddySceneBbq,
    light_meal: copy.buddySceneLightMeal,
  }

  async function create() {
    setCreating(true)
    setMessage("")
    setCopied(false)
    try {
      const response = await fetch("/api/diet/buddy/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sceneTag }),
      })
      const payload = (await response.json()) as {
        ok?: boolean
        sharePath?: string
        message?: string
        remainingToday?: number
      }
      if (!payload.ok || !payload.sharePath) {
        setMessage(payload.message || copy.buddyError)
        return
      }
      const absolute = payload.sharePath.startsWith("http")
        ? payload.sharePath
        : `${window.location.origin}${payload.sharePath}`
      setSharePath(payload.sharePath.startsWith("http") ? new URL(payload.sharePath).pathname : payload.sharePath)
      setShareUrl(absolute)
      setMessage(
        typeof payload.remainingToday === "number"
          ? `${copy.buddyRemaining}${payload.remainingToday}`
          : copy.buddyCreated
      )
    } catch {
      setMessage(copy.buddyError)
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
    <div className="mt-8 space-y-4">
      <Card className="bg-card ring-primary/20 relative overflow-hidden border-0 shadow-md ring-1">
        <div aria-hidden className="from-primary absolute inset-x-0 top-0 h-1 bg-gradient-to-r to-sky-500" />
        <CardHeader className="gap-2">
          <CardTitle className="text-lg font-medium">{copy.buddyTitle}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{copy.buddyLead}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {DIET_BUDDY_SCENES.map((scene) => (
              <Button
                key={scene}
                type="button"
                variant={sceneTag === scene ? "default" : "outline"}
                className="h-11 touch-manipulation rounded-full px-4"
                onClick={() => setSceneTag(scene)}
              >
                {sceneLabel[scene]}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            className="h-11 w-full touch-manipulation rounded-full"
            disabled={creating}
            onClick={() => void create()}
          >
            {creating ? copy.buddyCreating : copy.buddyCreate}
          </Button>
          {message ? <p className="text-muted-foreground text-sm">{message}</p> : null}
        </CardContent>
      </Card>
      {shareUrl ? (
        <div className="space-y-3">
          <DietBuddyInvite
            sceneLabel={sceneLabel[sceneTag]}
            title={copy.buddyInviteTitle}
            lead={copy.buddyInviteLead}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input value={shareUrl} readOnly className="h-11 rounded-xl" />
            <Button
              type="button"
              className="h-11 shrink-0 touch-manipulation rounded-full px-4"
              onClick={() => void copyLink()}
            >
              {copied ? copy.copied : copy.copyLink}
            </Button>
          </div>
          <p className="text-center">
            <Link href={sharePath} className="text-primary text-sm">
              {copy.buddyOpen}
            </Link>
          </p>
        </div>
      ) : null}
    </div>
  )
}

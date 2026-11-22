"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"

import { clearFitData, DEFAULT_SETTINGS, defaultFitData, readFitData, uid, writeFitData } from "@/lib/fit/store"
import type { FitData, FitSettings, ScheduleEntry, SessionRecord, WorkoutTemplate } from "@/lib/fit/types"

type FitDataContextValue = {
  data: FitData
  hydrated: boolean
  addTemplate: (template: WorkoutTemplate) => void
  updateTemplate: (template: WorkoutTemplate) => void
  deleteTemplate: (id: string) => void
  addSchedule: (schedule: Omit<ScheduleEntry, "id" | "createdAt">) => void
  deleteSchedule: (id: string) => void
  addSession: (session: SessionRecord) => void
  deleteSession: (id: string) => void
  updateSettings: (patch: Partial<FitSettings>) => void
  resetAll: () => void
}

const FitDataContext = createContext<FitDataContextValue | null>(null)

export function FitDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<FitData>(defaultFitData)
  const [hydrated, setHydrated] = useState(false)
  const hydratedRef = useRef(false)
  const skipPersistRef = useRef(false)

  useEffect(() => {
    const loaded = readFitData()
    skipPersistRef.current = true
    setData(loaded)
    hydratedRef.current = true
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydratedRef.current) return
    // 跳过 hydration 后第一次默认值写入，避免覆盖刚读出的本地数据。
    if (skipPersistRef.current) {
      skipPersistRef.current = false
      return
    }
    writeFitData(data)
  }, [data])

  const addTemplate = useCallback((template: WorkoutTemplate) => {
    setData((prev) => ({ ...prev, templates: [template, ...prev.templates] }))
  }, [])

  const updateTemplate = useCallback((template: WorkoutTemplate) => {
    setData((prev) => ({
      ...prev,
      templates: prev.templates.map((item) => (item.id === template.id ? { ...template, updatedAt: Date.now() } : item)),
    }))
  }, [])

  const deleteTemplate = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      templates: prev.templates.filter((item) => item.id !== id),
      schedules: prev.schedules.filter((schedule) => schedule.templateId !== id),
    }))
  }, [])

  const addSchedule = useCallback((schedule: Omit<ScheduleEntry, "id" | "createdAt">) => {
    setData((prev) => ({
      ...prev,
      schedules: [{ ...schedule, id: uid("schedule"), createdAt: Date.now() }, ...prev.schedules],
    }))
  }, [])

  const deleteSchedule = useCallback((id: string) => {
    setData((prev) => ({ ...prev, schedules: prev.schedules.filter((item) => item.id !== id) }))
  }, [])

  const addSession = useCallback((session: SessionRecord) => {
    setData((prev) => ({ ...prev, sessions: [session, ...prev.sessions].slice(0, 200) }))
  }, [])

  const deleteSession = useCallback((id: string) => {
    setData((prev) => ({ ...prev, sessions: prev.sessions.filter((item) => item.id !== id) }))
  }, [])

  const updateSettings = useCallback((patch: Partial<FitSettings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const resetAll = useCallback(() => {
    clearFitData()
    setData({ ...defaultFitData(), settings: { ...DEFAULT_SETTINGS } })
  }, [])

  const value = useMemo(
    () => ({
      data,
      hydrated,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addSchedule,
      deleteSchedule,
      addSession,
      deleteSession,
      updateSettings,
      resetAll,
    }),
    [
      data,
      hydrated,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addSchedule,
      deleteSchedule,
      addSession,
      deleteSession,
      updateSettings,
      resetAll,
    ]
  )

  return <FitDataContext.Provider value={value}>{children}</FitDataContext.Provider>
}

export function useFitData() {
  const context = useContext(FitDataContext)
  if (!context) throw new Error("useFitData must be used inside FitDataProvider")
  return context
}

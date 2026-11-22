"use client"

import { createContext, useContext, useMemo, useState } from "react"

type FitFocusContextValue = {
  focus: boolean
  setFocus: (value: boolean) => void
}

const FitFocusContext = createContext<FitFocusContextValue | null>(null)

/** 训练进行中隐藏模块底部 tab bar，让训练控制条独占底部。 */
export function FitFocusProvider({ children }: { children: React.ReactNode }) {
  const [focus, setFocus] = useState(false)
  const value = useMemo(() => ({ focus, setFocus }), [focus])
  return <FitFocusContext.Provider value={value}>{children}</FitFocusContext.Provider>
}

export function useFitFocus() {
  const context = useContext(FitFocusContext)
  if (!context) throw new Error("useFitFocus must be used inside FitFocusProvider")
  return context
}

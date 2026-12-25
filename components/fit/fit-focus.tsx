"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"

type FitFocusContextValue = {
  focus: boolean
  setFocus: (value: boolean) => void
}

const FitFocusContext = createContext<FitFocusContextValue | null>(null)

/** 训练进行中进入专注模式：隐藏模块侧栏、底部 tab bar 与站点顶栏/页脚。 */
export function FitFocusProvider({ children }: { children: React.ReactNode }) {
  const [focus, setFocus] = useState(false)
  const value = useMemo(() => ({ focus, setFocus }), [focus])

  useEffect(() => {
    const root = document.documentElement
    if (focus) root.dataset.fitFocus = "true"
    else delete root.dataset.fitFocus
    return () => {
      delete root.dataset.fitFocus
    }
  }, [focus])

  return <FitFocusContext.Provider value={value}>{children}</FitFocusContext.Provider>
}

export function useFitFocus() {
  const context = useContext(FitFocusContext)
  if (!context) throw new Error("useFitFocus must be used inside FitFocusProvider")
  return context
}

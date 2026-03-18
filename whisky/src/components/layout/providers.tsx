"use client"

import type { ReactNode } from "react"
import { ToastProvider } from "@/components/ui/toast"
import { LocaleContext, useLocaleState } from "@/hooks/use-locale"

export function Providers({ children }: { children: ReactNode }) {
  const localeState = useLocaleState()

  return (
    <LocaleContext.Provider value={localeState}>
      <ToastProvider>{children}</ToastProvider>
    </LocaleContext.Provider>
  )
}

"use client"

import { useState, useCallback, createContext, useContext } from "react"
import type { Locale } from "@/lib/i18n"

interface LocaleContextType {
  locale: Locale
  toggleLocale: () => void
}

export const LocaleContext = createContext<LocaleContextType>({
  locale: "ko",
  toggleLocale: () => {},
})

export function useLocale() {
  return useContext(LocaleContext)
}

export function useLocaleState(): LocaleContextType {
  const [locale, setLocale] = useState<Locale>("ko")

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "ko" ? "en" : "ko"))
  }, [])

  return { locale, toggleLocale }
}

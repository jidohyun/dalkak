"use client"

import { HistoryList } from "@/components/history/history-list"
import { useLocale } from "@/hooks/use-locale"
import { t } from "@/lib/i18n"

export default function HistoryPage() {
  const { locale } = useLocale()

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">{t(locale, "generationHistory")}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {t(locale, "generationHistoryDesc")}
        </p>
      </div>
      <HistoryList />
    </div>
  )
}

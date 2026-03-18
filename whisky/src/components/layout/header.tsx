"use client"

import Link from "next/link"
import { useLocale } from "@/hooks/use-locale"
import { t } from "@/lib/i18n"

export function Header() {
  const { locale, toggleLocale } = useLocale()

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E293B] bg-[#0F172A]/90 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-[#22C55E]">
            <span className="text-xs font-bold text-[#0F172A]">W</span>
          </div>
          <span className="text-sm font-bold tracking-tight text-[#F8FAFC]">whisky</span>
        </Link>
        <nav className="flex items-center gap-5">
          <Link
            href="/"
            className="text-[13px] font-medium text-[#94A3B8] transition-colors duration-200 hover:text-[#F8FAFC]"
          >
            {t(locale, "create")}
          </Link>
          <Link
            href="/history"
            className="text-[13px] font-medium text-[#94A3B8] transition-colors duration-200 hover:text-[#F8FAFC]"
          >
            {t(locale, "history")}
          </Link>
          <div className="h-4 w-px bg-[#1E293B]" />
          <button
            onClick={toggleLocale}
            className="cursor-pointer rounded border border-[#334155] px-2 py-0.5 text-[11px] font-medium text-[#94A3B8] transition-colors duration-200 hover:border-[#22C55E]/50 hover:text-[#22C55E]"
          >
            {locale === "ko" ? "EN" : "KO"}
          </button>
        </nav>
      </div>
    </header>
  )
}

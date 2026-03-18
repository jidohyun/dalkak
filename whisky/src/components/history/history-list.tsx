"use client"

import { useState } from "react"
import { useHistory } from "@/hooks/use-history"
import { Modal } from "@/components/ui/modal"
import { Spinner } from "@/components/ui/spinner"
import type { HistoryItem } from "@/types"

export function HistoryList() {
  const { items, meta, isLoading, goToPage } = useHistory()
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null)

  async function handleDownload(imageUrl: string, id: string) {
    try {
      const res = await fetch(imageUrl)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `whisky_${id}_${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      window.open(imageUrl, "_blank")
    }
  }

  const totalPages = Math.ceil(meta.total / meta.limit)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-[#1E293B]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-[#475569]">
            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="text-base font-medium text-[#E2E8F0]">No generations yet</h3>
        <p className="mt-1 text-sm text-[#64748B]">Start creating images to build your history</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedItem(item)}
            className="group cursor-pointer overflow-hidden rounded-lg border border-[#1E293B] bg-[#0F172A] transition-all duration-200 hover:border-[#334155]"
          >
            <div className="aspect-video overflow-hidden">
              <img
                src={item.imageUrl}
                alt="Generated"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="p-3">
              <p className="line-clamp-2 text-[11px] text-[#94A3B8]">{item.mergedPrompt}</p>
              <p className="mt-2 text-[11px] text-[#475569]">
                {new Date(item.createdAt).toLocaleDateString("ko-KR", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => goToPage(meta.page - 1)}
            disabled={meta.page <= 1}
            className="cursor-pointer rounded-lg border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#334155] hover:text-[#E2E8F0] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-xs text-[#64748B]">{meta.page} / {totalPages}</span>
          <button
            onClick={() => goToPage(meta.page + 1)}
            disabled={meta.page >= totalPages}
            className="cursor-pointer rounded-lg border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#334155] hover:text-[#E2E8F0] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <Modal open={!!selectedItem} onClose={() => setSelectedItem(null)}>
        {selectedItem && (
          <div className="flex flex-col gap-5">
            <img src={selectedItem.imageUrl} alt="Generated" className="w-full rounded-lg" />
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-widest text-[#64748B]">Prompt</span>
                <button
                  onClick={() => navigator.clipboard.writeText(selectedItem.mergedPrompt)}
                  className="cursor-pointer rounded bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-[#94A3B8] transition-colors hover:text-[#E2E8F0]"
                >
                  Copy
                </button>
              </div>
              <p className="rounded-lg bg-[#0F172A] p-4 text-sm leading-relaxed text-[#CBD5E1]">
                {selectedItem.mergedPrompt}
              </p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => handleDownload(selectedItem.imageUrl, selectedItem.id)}
                className="cursor-pointer rounded-lg bg-[#22C55E] px-4 py-2 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#16A34A]"
              >
                Download
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

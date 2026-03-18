"use client"

import { useState } from "react"
import { EditSessionModal } from "@/components/results/edit-session-modal"
import type { GenerationResult } from "@/types"

interface ResultGridProps {
  results: GenerationResult[]
}

export function ResultGrid({ results }: ResultGridProps) {
  const [selectedResult, setSelectedResult] = useState<GenerationResult | null>(null)

  if (results.length === 0) return null

  async function handleDownload(e: React.MouseEvent, result: GenerationResult) {
    e.stopPropagation()
    if (!result.imageUrl) return
    try {
      const res = await fetch(result.imageUrl)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `whisky_${result.id}_${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      window.open(result.imageUrl, "_blank")
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((result) => (
          <div
            key={result.id}
            className="group relative cursor-pointer overflow-hidden rounded-lg border border-[#1E293B] bg-[#0F172A] transition-all duration-200 hover:border-[#334155]"
            onClick={() => setSelectedResult(result)}
          >
            {result.status === "success" && result.imageUrl ? (
              <>
                <div className="aspect-video overflow-hidden">
                  <img
                    src={result.imageUrl}
                    alt="Generated"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0F172A] via-[#0F172A]/80 to-transparent px-3 pb-3 pt-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <span className="rounded bg-[#1E293B]/90 px-2 py-1 text-[10px] font-medium text-[#94A3B8] backdrop-blur-sm">
                    Click to edit
                  </span>
                  <button
                    onClick={(e) => handleDownload(e, result)}
                    className="cursor-pointer flex items-center gap-1 rounded bg-[#1E293B]/90 px-3 py-1.5 text-[11px] font-medium text-[#E2E8F0] backdrop-blur-sm transition-colors hover:bg-[#334155]"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M6 2v6m0 0L3.5 5.5M6 8l2.5-2.5M2 10h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Save
                  </button>
                </div>
              </>
            ) : (
              <div className="flex aspect-video items-center justify-center border border-red-500/20 bg-red-500/5">
                <div className="text-center">
                  <span className="text-xs font-medium text-red-400">Failed</span>
                  {result.error && (
                    <p className="mt-1 text-[11px] text-red-400/60">{result.error}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedResult && (
        <EditSessionModal
          open={!!selectedResult}
          onClose={() => setSelectedResult(null)}
          generationId={selectedResult.id}
          initialImageUrl={selectedResult.imageUrl || ""}
          initialPrompt={selectedResult.prompt}
        />
      )}
    </>
  )
}

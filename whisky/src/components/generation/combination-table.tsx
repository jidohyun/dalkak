"use client"

import type { UploadedImage } from "@/types"

export interface Combination {
  id: string
  subjectCaption?: string
  sceneCaption?: string
  styleCaption: string
  selected: boolean
}

interface CombinationTableProps {
  subjects: UploadedImage[]
  scenes: UploadedImage[]
  styles: UploadedImage[]
  combinations: Combination[]
  onToggle: (id: string) => void
  onToggleAll: () => void
}

export function CombinationTable({ combinations, onToggle, onToggleAll }: CombinationTableProps) {
  if (combinations.length === 0) return null

  const allSelected = combinations.every((c) => c.selected)
  const selectedCount = combinations.filter((c) => c.selected).length

  return (
    <div className="overflow-hidden rounded-lg border border-[#1E293B] bg-[#0F172A]">
      <div className="flex items-center justify-between border-b border-[#1E293B] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleAll}
            className={`cursor-pointer flex h-4 w-4 items-center justify-center rounded-sm border transition-colors duration-200 ${
              allSelected ? "border-[#22C55E] bg-[#22C55E]" : "border-[#334155] bg-transparent"
            }`}
          >
            {allSelected && (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 5l2 2 4-4" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <span className="text-xs font-medium text-[#94A3B8]">
            {selectedCount}/{combinations.length} selected
          </span>
        </div>
      </div>
      <div className="max-h-56 overflow-y-auto">
        {combinations.map((combo) => (
          <div
            key={combo.id}
            onClick={() => onToggle(combo.id)}
            className="flex cursor-pointer items-center gap-3 border-b border-[#1E293B]/50 px-4 py-2 transition-colors duration-200 hover:bg-[#1E293B]/30 last:border-b-0"
          >
            <button
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors duration-200 ${
                combo.selected ? "border-[#22C55E] bg-[#22C55E]" : "border-[#334155] bg-transparent"
              }`}
            >
              {combo.selected && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5l2 2 4-4" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <div className="flex flex-1 items-center gap-1.5 overflow-hidden text-[11px]">
              {combo.subjectCaption && (
                <>
                  <span className="truncate rounded bg-[#3B82F6]/10 px-1.5 py-0.5 text-[#60A5FA]">
                    {combo.subjectCaption.slice(0, 30)}...
                  </span>
                  <span className="text-[#334155]">+</span>
                </>
              )}
              {combo.sceneCaption && (
                <>
                  <span className="truncate rounded bg-[#10B981]/10 px-1.5 py-0.5 text-[#34D399]">
                    {combo.sceneCaption.slice(0, 30)}...
                  </span>
                  <span className="text-[#334155]">+</span>
                </>
              )}
              <span className="truncate rounded bg-[#A78BFA]/10 px-1.5 py-0.5 text-[#A78BFA]">
                {combo.styleCaption.slice(0, 30)}...
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

"use client"

import { useRef, useState, useCallback } from "react"
import { useCaption } from "@/hooks/use-caption"
import { Spinner } from "@/components/ui/spinner"
import type { CaptionType, UploadedImage } from "@/types"

interface ImageUploadCardProps {
  type: CaptionType
  label: string
  description: string
  value: UploadedImage | null
  onChange: (image: UploadedImage | null) => void
}

export function ImageUploadCard({ type, label, description, value, onChange }: ImageUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { generateCaption, isLoading } = useCaption()

  const handleFile = useCallback(async (file: File) => {
    const preview = URL.createObjectURL(file)
    onChange({ file, preview, caption: "", isLoading: true })
    const caption = await generateCaption(file, type)
    onChange({ file, preview, caption: caption || "", isLoading: false })
  }, [generateCaption, onChange, type])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file?.type.startsWith("image/")) handleFile(file)
  }

  function handleRemove() {
    if (value?.preview) URL.revokeObjectURL(value.preview)
    onChange(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  if (value) {
    return (
      <div className="group relative flex flex-col overflow-hidden rounded-lg border border-[#1E293B] bg-[#0F172A]">
        <div className="relative aspect-square overflow-hidden">
          <img src={value.preview} alt={label} className="h-full w-full object-cover" />
          <button
            onClick={handleRemove}
            className="cursor-pointer absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded bg-[#0F172A]/80 text-[#94A3B8] opacity-0 transition-all duration-200 hover:bg-[#0F172A] hover:text-[#F8FAFC] group-hover:opacity-100"
            aria-label="Remove image"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 2l8 8m0-8l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="flex flex-col gap-1.5 p-3">
          <span className="text-[10px] font-medium uppercase tracking-widest text-[#64748B]">{label}</span>
          {value.isLoading || isLoading ? (
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <Spinner size="sm" />
              <span>Analyzing...</span>
            </div>
          ) : (
            <textarea
              value={value.caption}
              onChange={(e) => onChange({ ...value, caption: e.target.value })}
              placeholder="Edit caption..."
              className="min-h-[56px] resize-none rounded border border-[#1E293B] bg-[#0F172A] p-2 text-xs text-[#CBD5E1] placeholder:text-[#334155] transition-colors duration-200 focus:border-[#22C55E]/30 focus:ring-1 focus:ring-[#22C55E]/10"
              rows={3}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-all duration-200 ${
        isDragging
          ? "border-[#22C55E]/50 bg-[#22C55E]/5"
          : "border-[#1E293B] bg-[#0F172A] hover:border-[#334155] hover:bg-[#1E293B]/30"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFile(file) }}
        className="hidden"
      />
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded bg-[#1E293B]">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-[#64748B]">
          <path d="M10 4v12m-6-6h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <span className="text-sm font-medium text-[#E2E8F0]">{label}</span>
      <span className="mt-1 text-xs text-[#64748B]">{description}</span>
    </div>
  )
}

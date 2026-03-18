"use client"

import { useState, useEffect, useRef } from "react"
import { Modal } from "@/components/ui/modal"
import { Spinner } from "@/components/ui/spinner"

interface SessionItem {
  id: string
  imageUrl: string
  prompt: string
  editPrompt: string | null
  version: number
  createdAt: string
}

interface EditSessionModalProps {
  open: boolean
  onClose: () => void
  generationId: string | null
  initialImageUrl: string
  initialPrompt: string
}

export function EditSessionModal({
  open,
  onClose,
  generationId,
  initialImageUrl,
  initialPrompt,
}: EditSessionModalProps) {
  const [items, setItems] = useState<SessionItem[]>([])
  const [editText, setEditText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const [latestId, setLatestId] = useState<string | null>(generationId)

  // Fetch session history
  useEffect(() => {
    if (!open || !generationId) return

    async function fetchSession() {
      setIsFetching(true)
      try {
        const res = await fetch(`/api/session?generationId=${generationId}`)
        const data = await res.json()
        if (data.items && data.items.length > 0) {
          setItems(data.items)
          setLatestId(data.items[data.items.length - 1].id)
        } else {
          setItems([{
            id: generationId!,
            imageUrl: initialImageUrl,
            prompt: initialPrompt,
            editPrompt: null,
            version: 1,
            createdAt: new Date().toISOString(),
          }])
          setLatestId(generationId)
        }
      } catch {
        setItems([{
          id: generationId!,
          imageUrl: initialImageUrl,
          prompt: initialPrompt,
          editPrompt: null,
          version: 1,
          createdAt: new Date().toISOString(),
        }])
        setLatestId(generationId)
      } finally {
        setIsFetching(false)
      }
    }

    fetchSession()
  }, [open, generationId, initialImageUrl, initialPrompt])

  // Scroll to bottom on new items
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [items])

  async function handleEdit() {
    if (!editText.trim() || !latestId || isLoading) return

    setIsLoading(true)
    const editPrompt = editText.trim()
    setEditText("")

    try {
      const res = await fetch("/api/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ generationId: latestId, editPrompt }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Edit failed")
      }

      const newItem: SessionItem = {
        id: data.id,
        imageUrl: data.imageUrl,
        prompt: data.prompt,
        editPrompt: data.editPrompt,
        version: data.version,
        createdAt: data.createdAt,
      }

      setItems((prev) => [...prev, newItem])
      setLatestId(data.id)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Edit failed"
      setItems((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          imageUrl: "",
          prompt: message,
          editPrompt: editPrompt,
          version: (prev[prev.length - 1]?.version || 0) + 1,
          createdAt: new Date().toISOString(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleEdit()
    }
  }

  // Extract display prompt (show Korean original if available)
  function getDisplayPrompt(prompt: string): { original: string; translated: string | null } {
    const parts = prompt.split("\n---\n")
    if (parts.length >= 2) {
      return { original: parts[0], translated: parts[1] }
    }
    return { original: prompt, translated: null }
  }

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

  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex flex-col" style={{ maxHeight: "80vh" }}>
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-widest text-[#64748B]">
            Edit Session — {items.length} version{items.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Chat History */}
        <div className="flex-1 space-y-4 overflow-y-auto pr-1" style={{ maxHeight: "60vh" }}>
          {isFetching ? (
            <div className="flex justify-center py-8">
              <Spinner size="md" />
            </div>
          ) : (
            items.map((item) => {
              const { original, translated } = getDisplayPrompt(item.prompt)
              return (
                <div key={item.id} className="space-y-2">
                  {/* Edit instruction (user message) */}
                  {item.editPrompt && (
                    <div className="flex justify-end">
                      <div className="max-w-[80%] rounded-lg bg-[#22C55E]/10 px-3 py-2 text-sm text-[#22C55E]">
                        {item.editPrompt}
                      </div>
                    </div>
                  )}

                  {/* Generated image (AI response) */}
                  {item.imageUrl ? (
                    <div className="space-y-2">
                      <div className="group relative overflow-hidden rounded-lg">
                        <img
                          src={item.imageUrl}
                          alt={`v${item.version}`}
                          className="w-full rounded-lg"
                        />
                        <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <span className="rounded bg-[#0F172A]/80 px-2 py-0.5 text-[10px] font-bold text-[#94A3B8]">
                            v{item.version}
                          </span>
                          <button
                            onClick={() => handleDownload(item.imageUrl, item.id)}
                            className="cursor-pointer rounded bg-[#0F172A]/80 px-2 py-0.5 text-[10px] font-medium text-[#94A3B8] hover:text-[#E2E8F0]"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#0F172A] p-3">
                        <p className="text-xs leading-relaxed text-[#94A3B8]">{original}</p>
                        {translated && (
                          <p className="mt-1.5 border-t border-[#1E293B] pt-1.5 text-[11px] text-[#475569]">
                            {translated}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                      <p className="text-xs text-red-400">{original}</p>
                    </div>
                  )}
                </div>
              )
            })
          )}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex items-center gap-2 py-2">
              <Spinner size="sm" />
              <span className="text-xs text-[#64748B]">Generating edit...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="mt-4 flex gap-2 border-t border-[#1E293B] pt-4">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe how to modify the image..."
            disabled={isLoading}
            className="flex-1 rounded-lg border border-[#1E293B] bg-[#0F172A] px-4 py-2.5 text-sm text-[#E2E8F0] placeholder:text-[#334155] transition-colors focus:border-[#22C55E]/50 focus:ring-1 focus:ring-[#22C55E]/20 disabled:opacity-50"
          />
          <button
            onClick={handleEdit}
            disabled={!editText.trim() || isLoading}
            className="cursor-pointer rounded-lg bg-[#22C55E] px-4 py-2.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#16A34A] disabled:opacity-50"
          >
            {isLoading ? <Spinner size="sm" /> : "Send"}
          </button>
        </div>
      </div>
    </Modal>
  )
}

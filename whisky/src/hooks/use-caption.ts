"use client"

import { useState } from "react"
import type { CaptionType } from "@/types"

export function useCaption() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function generateCaption(file: File, type: CaptionType): Promise<string | null> {
    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("image", file)
      formData.append("type", type)

      const res = await fetch("/api/caption", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Caption generation failed")
      }

      return data.caption
    } catch (err) {
      const message = err instanceof Error ? err.message : "Caption generation failed"
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  return { generateCaption, isLoading, error }
}

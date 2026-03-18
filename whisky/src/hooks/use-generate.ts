"use client"

import { useState } from "react"
import type { GenerateRequest, GenerationResult, BatchGenerateResponse } from "@/types"

export function useGenerate() {
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState({ completed: 0, total: 0 })
  const [error, setError] = useState<string | null>(null)

  async function generateSingle(request: GenerateRequest): Promise<GenerationResult | null> {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Generation failed")
      }

      return data as GenerationResult
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed"
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  async function generateBatch(
    combinations: GenerateRequest[]
  ): Promise<BatchGenerateResponse | null> {
    setIsLoading(true)
    setError(null)
    setProgress({ completed: 0, total: combinations.length })

    try {
      const res = await fetch("/api/generate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ combinations }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Batch generation failed")
      }

      const response = data as BatchGenerateResponse
      setProgress({ completed: response.summary.total, total: response.summary.total })
      return response
    } catch (err) {
      const message = err instanceof Error ? err.message : "Batch generation failed"
      setError(message)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  return { generateSingle, generateBatch, isLoading, progress, error }
}

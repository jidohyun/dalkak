"use client"

import { useState, useEffect, useCallback } from "react"
import type { HistoryItem, HistoryResponse } from "@/types"

export function useHistory(initialPage = 1, limit = 20) {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [meta, setMeta] = useState({ total: 0, page: initialPage, limit })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchHistory = useCallback(async (page: number) => {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/history?page=${page}&limit=${limit}`)
      const data: HistoryResponse = await res.json()

      if (!res.ok) {
        throw new Error("Failed to fetch history")
      }

      setItems(data.items)
      setMeta(data.meta)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch history"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [limit])

  useEffect(() => {
    fetchHistory(initialPage)
  }, [fetchHistory, initialPage])

  function goToPage(page: number) {
    fetchHistory(page)
  }

  return { items, meta, isLoading, error, goToPage, refresh: () => fetchHistory(meta.page) }
}

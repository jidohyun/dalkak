export type CaptionType = "subject" | "scene" | "style"

export interface CaptionRequest {
  image: File
  type: CaptionType
}

export interface CaptionResponse {
  caption: string
}

export interface GenerateRequest {
  subjectCaption?: string
  sceneCaption?: string
  styleCaption: string
}

export interface BatchGenerateRequest {
  combinations: GenerateRequest[]
}

export interface GenerationResult {
  id: string
  imageUrl: string | null
  prompt: string
  status: "success" | "failed"
  error?: string
  createdAt: string
}

export interface BatchGenerateResponse {
  results: GenerationResult[]
  summary: {
    total: number
    success: number
    failed: number
  }
}

export interface HistoryItem {
  id: string
  subjectCaption: string | null
  sceneCaption: string | null
  styleCaption: string
  mergedPrompt: string
  imageUrl: string
  batchId: string | null
  status: string
  createdAt: string
}

export interface HistoryResponse {
  items: HistoryItem[]
  meta: {
    total: number
    page: number
    limit: number
  }
}

export interface UploadedImage {
  file: File
  preview: string
  caption: string
  isLoading: boolean
}

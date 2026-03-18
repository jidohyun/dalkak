import { MAX_FILE_SIZE, SUPPORTED_IMAGE_TYPES } from "./constants"

export function validateImage(file: { size: number; type: string }): string | null {
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    return `Unsupported image format. Supported: JPEG, PNG, WebP`
  }
  if (file.size > MAX_FILE_SIZE) {
    return `File too large. Maximum size: ${MAX_FILE_SIZE / 1024 / 1024}MB`
  }
  return null
}

export async function fileToBase64(file: Blob): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer())
  return buffer.toString("base64")
}

export function getMimeType(file: { type: string }): string {
  return file.type || "image/jpeg"
}

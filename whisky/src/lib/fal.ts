import { fal } from "@fal-ai/client"

let configured = false

function ensureConfig() {
  if (configured) return
  const key = process.env.FAL_KEY
  if (!key) {
    throw new Error("FAL_KEY is not configured")
  }
  fal.config({ credentials: key })
  configured = true
}

export async function generateImage(prompt: string): Promise<string> {
  ensureConfig()

  const result = await fal.subscribe("fal-ai/flux/schnell", {
    input: {
      prompt,
      image_size: "landscape_16_9",
      num_images: 1,
    },
  })

  const data = result.data as Record<string, unknown>
  const images = data?.images as Array<{ url: string }> | undefined
  const imageUrl = images?.[0]?.url
  if (!imageUrl) {
    throw new Error("FLUX returned no image")
  }

  return imageUrl
}

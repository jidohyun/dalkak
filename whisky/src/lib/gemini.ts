import { GoogleGenerativeAI } from "@google/generative-ai"
import type { CaptionType } from "@/types"
import { CAPTION_MAX_TOKENS } from "./constants"

const SYSTEM_PROMPTS: Record<CaptionType, string> = {
  subject:
    "Describe the main subject or object in this image in detail. Focus on appearance, pose, expression, colors, and distinguishing features. Be concise but vivid. Output only the description, no preamble.",
  scene:
    "Describe the environment, setting, and background of this image in detail. Focus on the location, lighting, atmosphere, time of day, and spatial elements. Be concise but vivid. Output only the description, no preamble.",
  style:
    "Describe the artistic style of this image in detail. Focus on the art technique, color palette, lighting style, texture, brushwork, and overall aesthetic. Be concise but vivid. Output only the description, no preamble.",
}

export async function generateCaption(
  imageBase64: string,
  mimeType: string,
  type: CaptionType
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured")
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { text: SYSTEM_PROMPTS[type] },
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      maxOutputTokens: CAPTION_MAX_TOKENS,
      temperature: 0.4,
    },
  })

  const text = result.response.text()
  if (!text) {
    throw new Error("Gemini returned empty caption")
  }

  return text.trim()
}

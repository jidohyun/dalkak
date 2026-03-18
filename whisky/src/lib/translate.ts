import { GoogleGenerativeAI } from "@google/generative-ai"

const TRANSLATE_PROMPT = `You are an expert prompt engineer for AI image generation.
Your task: translate the user's prompt into an optimized English prompt for FLUX image generation.

Rules:
- If the input is already in English, improve it for image generation (add detail, visual descriptors)
- If the input is in Korean or another language, translate AND optimize for image generation
- Add visual details: lighting, composition, style, mood, colors
- Keep the core meaning intact
- Output ONLY the English prompt, nothing else
- Maximum 400 characters

User prompt:`

function containsKorean(text: string): boolean {
  return /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(text)
}

export async function translatePrompt(prompt: string): Promise<{
  originalPrompt: string
  translatedPrompt: string
  wasTranslated: boolean
}> {
  if (!containsKorean(prompt)) {
    return { originalPrompt: prompt, translatedPrompt: prompt, wasTranslated: false }
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return { originalPrompt: prompt, translatedPrompt: prompt, wasTranslated: false }
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: `${TRANSLATE_PROMPT} ${prompt}` }] }],
    generationConfig: { maxOutputTokens: 200, temperature: 0.3 },
  })

  const translated = result.response.text()?.trim()
  if (!translated) {
    return { originalPrompt: prompt, translatedPrompt: prompt, wasTranslated: false }
  }

  return { originalPrompt: prompt, translatedPrompt: translated, wasTranslated: true }
}

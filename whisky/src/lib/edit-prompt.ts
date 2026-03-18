import { GoogleGenerativeAI } from "@google/generative-ai"

const EDIT_SYSTEM_PROMPT = `You are an expert prompt engineer for AI image generation.
You will receive an original image generation prompt and a user's edit instruction.
Your task: create a NEW prompt that incorporates the edit instruction into the original prompt.

Rules:
- Preserve the core subject and composition from the original prompt
- Apply the user's edit instruction precisely
- If the edit is in Korean, understand it and output the result in English
- Add visual details for image generation quality
- Output ONLY the new English prompt, nothing else
- Maximum 400 characters

Original prompt:
{original}

Edit instruction:
{edit}`

export async function combineEditPrompt(
  originalPrompt: string,
  editInstruction: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured")
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

  const prompt = EDIT_SYSTEM_PROMPT
    .replace("{original}", originalPrompt)
    .replace("{edit}", editInstruction)

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: 200, temperature: 0.3 },
  })

  const combined = result.response.text()?.trim()
  if (!combined) {
    throw new Error("Failed to combine edit prompt")
  }

  return combined
}

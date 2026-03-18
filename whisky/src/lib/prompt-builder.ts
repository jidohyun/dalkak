import { PROMPT_MAX_LENGTH } from "./constants"

export function buildPrompt(params: {
  subjectCaption?: string
  sceneCaption?: string
  styleCaption: string
}): string {
  const { subjectCaption, sceneCaption, styleCaption } = params
  const parts: string[] = []

  if (subjectCaption?.trim()) {
    parts.push(subjectCaption.trim())
  }

  if (sceneCaption?.trim()) {
    const prefix = parts.length > 0 ? "in " : ""
    parts.push(`${prefix}${sceneCaption.trim()}`)
  }

  if (styleCaption.trim()) {
    const prefix = parts.length > 0 ? "rendered in " : ""
    parts.push(`${prefix}${styleCaption.trim()}`)
  }

  const prompt = parts.join(", ")

  if (prompt.length > PROMPT_MAX_LENGTH) {
    return prompt.slice(0, PROMPT_MAX_LENGTH).replace(/,?\s*$/, "")
  }

  return prompt
}

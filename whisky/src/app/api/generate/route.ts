import { NextRequest, NextResponse } from "next/server"
import { buildPrompt } from "@/lib/prompt-builder"
import { generateImage } from "@/lib/fal"
import { translatePrompt } from "@/lib/translate"
import { db } from "@/db"
import { generations } from "@/db/schema"
import { nanoid } from "nanoid"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { subjectCaption, sceneCaption, styleCaption } = body

    if (!styleCaption) {
      return NextResponse.json(
        { error: "styleCaption is required" },
        { status: 422 }
      )
    }

    const prompt = buildPrompt({ subjectCaption, sceneCaption, styleCaption })

    // Translate Korean prompt to optimized English
    const { translatedPrompt, originalPrompt, wasTranslated } = await translatePrompt(prompt)
    const fluxPrompt = translatedPrompt

    const imageUrl = await generateImage(fluxPrompt)
    const id = `gen_${nanoid(12)}`
    const now = new Date().toISOString()

    await db.insert(generations).values({
      id,
      subjectCaption: subjectCaption || null,
      sceneCaption: sceneCaption || null,
      styleCaption,
      mergedPrompt: wasTranslated ? `${originalPrompt}\n---\n${fluxPrompt}` : fluxPrompt,
      imageUrl,
      status: "success",
      createdAt: now,
    })

    return NextResponse.json({
      id,
      imageUrl,
      prompt: wasTranslated ? `${originalPrompt}\n---\n${fluxPrompt}` : fluxPrompt,
      originalPrompt: wasTranslated ? originalPrompt : undefined,
      translatedPrompt: wasTranslated ? fluxPrompt : undefined,
      createdAt: now,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image generation failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

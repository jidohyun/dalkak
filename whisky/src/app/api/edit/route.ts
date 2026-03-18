import { NextRequest, NextResponse } from "next/server"
import { combineEditPrompt } from "@/lib/edit-prompt"
import { generateImage } from "@/lib/fal"
import { db } from "@/db"
import { generations } from "@/db/schema"
import { eq } from "drizzle-orm"
import { nanoid } from "nanoid"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { generationId, editPrompt } = body

    if (!generationId || !editPrompt) {
      return NextResponse.json(
        { error: "generationId and editPrompt are required" },
        { status: 400 }
      )
    }

    // Fetch the parent generation
    const parent = await db
      .select()
      .from(generations)
      .where(eq(generations.id, generationId))
      .limit(1)

    if (parent.length === 0) {
      return NextResponse.json({ error: "Generation not found" }, { status: 404 })
    }

    const parentGen = parent[0]

    // Extract the English prompt (after --- if translated, or full prompt)
    const promptParts = parentGen.mergedPrompt.split("\n---\n")
    const lastEnglishPrompt = promptParts[promptParts.length - 1]

    // Combine original + edit instruction via Gemini
    const newPrompt = await combineEditPrompt(lastEnglishPrompt, editPrompt)

    // Generate new image with FLUX
    const imageUrl = await generateImage(newPrompt)

    // Determine session info
    const sessionId = parentGen.sessionId || `sess_${nanoid(12)}`
    const newVersion = (parentGen.version || 1) + 1
    const id = `gen_${nanoid(12)}`
    const now = new Date().toISOString()

    // If parent didn't have a sessionId, update it
    if (!parentGen.sessionId) {
      await db
        .update(generations)
        .set({ sessionId })
        .where(eq(generations.id, parentGen.id))
    }

    // Save new generation
    await db.insert(generations).values({
      id,
      subjectCaption: parentGen.subjectCaption,
      sceneCaption: parentGen.sceneCaption,
      styleCaption: parentGen.styleCaption,
      mergedPrompt: `${editPrompt}\n---\n${newPrompt}`,
      imageUrl,
      sessionId,
      parentId: parentGen.id,
      version: newVersion,
      editPrompt,
      status: "success",
      createdAt: now,
    })

    return NextResponse.json({
      id,
      imageUrl,
      prompt: newPrompt,
      editPrompt,
      version: newVersion,
      sessionId,
      createdAt: now,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Edit failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

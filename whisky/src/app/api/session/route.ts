import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { generations } from "@/db/schema"
import { eq, asc } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get("sessionId")
    const generationId = searchParams.get("generationId")

    if (!sessionId && !generationId) {
      return NextResponse.json(
        { error: "sessionId or generationId is required" },
        { status: 400 }
      )
    }

    let targetSessionId = sessionId

    // If generationId provided, look up its sessionId
    if (!targetSessionId && generationId) {
      const gen = await db
        .select({ sessionId: generations.sessionId })
        .from(generations)
        .where(eq(generations.id, generationId))
        .limit(1)

      if (gen.length === 0) {
        return NextResponse.json({ error: "Generation not found" }, { status: 404 })
      }

      targetSessionId = gen[0].sessionId

      // If no session exists yet, return just this single generation
      if (!targetSessionId) {
        const single = await db
          .select()
          .from(generations)
          .where(eq(generations.id, generationId))
          .limit(1)

        return NextResponse.json({
          sessionId: null,
          items: single.map((item) => ({
            id: item.id,
            imageUrl: item.imageUrl,
            prompt: item.mergedPrompt,
            editPrompt: item.editPrompt,
            version: item.version,
            createdAt: item.createdAt,
          })),
        })
      }
    }

    const items = await db
      .select()
      .from(generations)
      .where(eq(generations.sessionId, targetSessionId!))
      .orderBy(asc(generations.version))

    return NextResponse.json({
      sessionId: targetSessionId,
      items: items.map((item) => ({
        id: item.id,
        imageUrl: item.imageUrl,
        prompt: item.mergedPrompt,
        editPrompt: item.editPrompt,
        version: item.version,
        createdAt: item.createdAt,
      })),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch session"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

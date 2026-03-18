import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { generations } from "@/db/schema"
import { desc, count, eq } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10))
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)))
    const offset = (page - 1) * limit

    const items = await db
      .select()
      .from(generations)
      .where(eq(generations.status, "success"))
      .orderBy(desc(generations.createdAt))
      .limit(limit)
      .offset(offset)

    const totalResult = await db
      .select({ value: count() })
      .from(generations)
      .where(eq(generations.status, "success"))

    const total = totalResult[0]?.value ?? 0

    return NextResponse.json({
      items: items.map((item) => ({
        id: item.id,
        subjectCaption: item.subjectCaption,
        sceneCaption: item.sceneCaption,
        styleCaption: item.styleCaption,
        mergedPrompt: item.mergedPrompt,
        imageUrl: item.imageUrl,
        batchId: item.batchId,
        status: item.status,
        createdAt: item.createdAt,
      })),
      meta: { total, page, limit },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch history"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

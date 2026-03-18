import { NextRequest, NextResponse } from "next/server"
import { buildPrompt } from "@/lib/prompt-builder"
import { generateImage } from "@/lib/fal"
import { translatePrompt } from "@/lib/translate"
import { db } from "@/db"
import { generations } from "@/db/schema"
import { nanoid } from "nanoid"
import { MAX_BATCH_SIZE, BATCH_CONCURRENCY } from "@/lib/constants"
import type { GenerateRequest, GenerationResult } from "@/types"

async function processWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>
): Promise<PromiseSettledResult<R>[]> {
  const results: PromiseSettledResult<R>[] = []
  const executing: Promise<void>[] = []

  for (const item of items) {
    const p = fn(item)
      .then((value) => {
        results.push({ status: "fulfilled", value })
      })
      .catch((reason) => {
        results.push({ status: "rejected", reason })
      })
      .then(() => {
        executing.splice(executing.indexOf(p), 1)
      })

    executing.push(p)

    if (executing.length >= concurrency) {
      await Promise.race(executing)
    }
  }

  await Promise.all(executing)
  return results
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { combinations } = body as { combinations: GenerateRequest[] }

    if (!combinations || !Array.isArray(combinations) || combinations.length === 0) {
      return NextResponse.json(
        { error: "combinations array is required and must not be empty" },
        { status: 400 }
      )
    }

    if (combinations.length > MAX_BATCH_SIZE) {
      return NextResponse.json(
        { error: `Maximum ${MAX_BATCH_SIZE} combinations per batch` },
        { status: 400 }
      )
    }

    const batchId = `batch_${nanoid(12)}`
    const results: GenerationResult[] = []

    const settled = await processWithConcurrency(
      combinations,
      BATCH_CONCURRENCY,
      async (combo) => {
        const prompt = buildPrompt(combo)
        const { translatedPrompt, originalPrompt, wasTranslated } = await translatePrompt(prompt)
        const imageUrl = await generateImage(translatedPrompt)
        const displayPrompt = wasTranslated
          ? `${originalPrompt}\n---\n${translatedPrompt}`
          : translatedPrompt
        return { prompt: displayPrompt, imageUrl }
      }
    )

    for (let i = 0; i < settled.length; i++) {
      const id = `gen_${nanoid(12)}`
      const now = new Date().toISOString()
      const combo = combinations[i]
      const result = settled[i]

      if (result.status === "fulfilled") {
        const { prompt, imageUrl } = result.value

        await db.insert(generations).values({
          id,
          subjectCaption: combo.subjectCaption || null,
          sceneCaption: combo.sceneCaption || null,
          styleCaption: combo.styleCaption,
          mergedPrompt: prompt,
          imageUrl,
          batchId,
          status: "success",
          createdAt: now,
        })

        results.push({ id, imageUrl, prompt, status: "success", createdAt: now })
      } else {
        const errorMsg = result.reason instanceof Error
          ? result.reason.message
          : "Generation failed"
        const prompt = buildPrompt(combo)

        await db.insert(generations).values({
          id,
          subjectCaption: combo.subjectCaption || null,
          sceneCaption: combo.sceneCaption || null,
          styleCaption: combo.styleCaption,
          mergedPrompt: prompt,
          imageUrl: "",
          batchId,
          status: "failed",
          errorMessage: errorMsg,
          createdAt: now,
        })

        results.push({
          id,
          imageUrl: null,
          prompt,
          status: "failed",
          error: errorMsg,
          createdAt: now,
        })
      }
    }

    const success = results.filter((r) => r.status === "success").length
    const failed = results.filter((r) => r.status === "failed").length

    return NextResponse.json({
      results,
      summary: { total: results.length, success, failed },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Batch generation failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

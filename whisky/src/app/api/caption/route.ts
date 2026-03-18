import { NextRequest, NextResponse } from "next/server"
import { generateCaption } from "@/lib/gemini"
import { validateImage, fileToBase64, getMimeType } from "@/lib/image-utils"
import type { CaptionType } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const image = formData.get("image") as File | null
    const type = formData.get("type") as CaptionType | null

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    if (!type || !["subject", "scene", "style"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid type. Must be: subject, scene, or style" },
        { status: 400 }
      )
    }

    const validationError = validateImage(image)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const base64 = await fileToBase64(image)
    const mimeType = getMimeType(image)
    const caption = await generateCaption(base64, mimeType, type)

    return NextResponse.json({ caption })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Caption generation failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

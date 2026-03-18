import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core"

export const generations = sqliteTable(
  "generations",
  {
    id: text("id").primaryKey(),
    subjectCaption: text("subject_caption"),
    sceneCaption: text("scene_caption"),
    styleCaption: text("style_caption").notNull(),
    mergedPrompt: text("merged_prompt").notNull(),
    imageUrl: text("image_url").notNull(),
    batchId: text("batch_id"),
    sessionId: text("session_id"),
    parentId: text("parent_id"),
    version: integer("version").notNull().default(1),
    editPrompt: text("edit_prompt"),
    status: text("status").notNull().default("success"),
    errorMessage: text("error_message"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("idx_generations_created_at").on(table.createdAt),
    index("idx_generations_batch_id").on(table.batchId),
    index("idx_generations_session_id").on(table.sessionId),
  ]
)

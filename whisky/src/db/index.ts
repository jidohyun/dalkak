import { drizzle } from "drizzle-orm/libsql"
import { createClient } from "@libsql/client"
import * as schema from "./schema"

function createDb() {
  const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./local.db"
  const authToken = process.env.TURSO_AUTH_TOKEN

  const client = createClient({
    url,
    authToken,
  })

  return drizzle(client, { schema })
}

export const db = createDb()

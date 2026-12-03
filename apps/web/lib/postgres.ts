import "server-only"

import postgres from "postgres"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is not configured.")

const globalForPostgres = globalThis as typeof globalThis & {
  dealershipPostgres?: ReturnType<typeof postgres>
}

const sql =
  globalForPostgres.dealershipPostgres ??
  postgres(connectionString, {
    ssl: "require",
    max: 4,
    // Supabase's transaction pooler can hang when queries are pipelined.
    max_pipeline: 1,
    connect_timeout: 10,
    query_timeout: 15,
    prepare: false,
  })

if (process.env.NODE_ENV !== "production") {
  globalForPostgres.dealershipPostgres = sql
}

export default sql

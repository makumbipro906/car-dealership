import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import Database from "better-sqlite3"
import { PrismaClient } from "@prisma/client"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const envPath = path.join(root, "apps", "web", ".env.local")

for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
  if (!match || process.env[match[1]]) continue
  process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2")
}

if (!process.env.DIRECT_URL) {
  throw new Error("DIRECT_URL is required in apps/web/.env.local for the migration.")
}

const tableOrder = [
  "brands",
  "vehicle_category_groups",
  "vehicle_fuel_types",
  "vehicle_transmissions",
  "vehicle_drivetrains",
  "vehicle_conditions",
  "vehicle_locations",
  "vehicle_availability_statuses",
  "vehicle_specification_definitions",
  "workflow_statuses",
  "customers",
  "vehicle_categories",
  "brand_category_assignments",
  "vehicles",
  "vehicle_category_assignments",
  "vehicle_images",
  "vehicle_specifications",
  "customer_inquiries",
  "vehicle_viewing_requests",
  "trade_in_requests",
  "vehicle_submissions",
  "vehicle_submission_images",
  "saved_searches",
  "vehicle_favorites",
]

function orderCategories(rows) {
  const pending = new Map(rows.map((row) => [row.id, row]))
  const ordered = []
  const added = new Set()

  while (pending.size) {
    let progressed = false
    for (const [id, row] of pending) {
      if (row.parent_category_id === null || added.has(row.parent_category_id)) {
        ordered.push(row)
        added.add(id)
        pending.delete(id)
        progressed = true
      }
    }
    if (!progressed) throw new Error("Vehicle category parents contain a cycle or missing parent.")
  }

  return ordered
}

function quoteIdentifier(identifier) {
  return `"${identifier.replaceAll('"', '""')}"`
}

const sourcePath = process.env.DEALERSHIP_DATABASE_PATH
  ? path.resolve(process.env.DEALERSHIP_DATABASE_PATH)
  : path.join(root, "database", "dealership.sqlite")
const source = new Database(sourcePath, { readonly: true, fileMustExist: true })
const prisma = new PrismaClient({ datasources: { db: { url: process.env.DIRECT_URL } } })

try {
  const sourceTables = new Set(source.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  ).all().map(({ name }) => name))
  const missingTables = tableOrder.filter((table) => !sourceTables.has(table))
  if (missingTables.length) throw new Error(`SQLite database is missing tables: ${missingTables.join(", ")}`)

  const sourceCounts = new Map()
  for (const table of tableOrder) {
    sourceCounts.set(table, source.prepare(`SELECT COUNT(*) AS count FROM ${quoteIdentifier(table)}`).get().count)
  }

  await prisma.$transaction(async (transaction) => {
    for (const table of tableOrder) {
      const target = await transaction.$queryRawUnsafe(
        `SELECT COUNT(*)::int AS count FROM ${quoteIdentifier(table)}`,
      )
      if (target[0]?.count !== 0) {
        throw new Error(`Supabase table "${table}" is not empty; refusing to merge or overwrite data.`)
      }
    }

    for (const table of tableOrder) {
      const columns = source.prepare(`PRAGMA table_info(${quoteIdentifier(table)})`).all().map(({ name }) => name)
      let rows = source.prepare(`SELECT * FROM ${quoteIdentifier(table)} ORDER BY rowid`).all()
      if (table === "vehicle_categories") rows = orderCategories(rows)
      if (!rows.length) continue

      const columnSql = columns.map(quoteIdentifier).join(", ")
      const valuesSql = columns.map((_, index) => `$${index + 1}`).join(", ")
      const insert = `INSERT INTO ${quoteIdentifier(table)} (${columnSql}) VALUES (${valuesSql})`
      for (const row of rows) {
        await transaction.$executeRawUnsafe(insert, ...columns.map((column) => row[column]))
      }
    }

    const identityTables = tableOrder.filter((table) =>
      source.prepare(`PRAGMA table_info(${quoteIdentifier(table)})`).all().some((column) => column.name === "id" && column.pk === 1),
    )
    for (const table of identityTables) {
      await transaction.$queryRawUnsafe(
        `SELECT setval(pg_get_serial_sequence('public.${table}', 'id'), GREATEST(COALESCE(MAX(id), 1), 1), COUNT(*) > 0) FROM ${quoteIdentifier(table)}`,
      )
    }

    for (const table of tableOrder) {
      const target = await transaction.$queryRawUnsafe(
        `SELECT COUNT(*)::int AS count FROM ${quoteIdentifier(table)}`,
      )
      if (target[0]?.count !== sourceCounts.get(table)) {
        throw new Error(`Row count mismatch for "${table}": source=${sourceCounts.get(table)}, target=${target[0]?.count}.`)
      }
    }
  }, { timeout: 120_000 })

  for (const table of tableOrder) {
    console.log(`${table}: ${sourceCounts.get(table)} rows migrated`)
  }
} finally {
  source.close()
  await prisma.$disconnect()
}

import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/authz"
import sql from "@/lib/postgres"

const allowedFilters = new Set([
  "q", "brand", "category", "location", "condition", "year",
  "minPrice", "maxPrice", "fuel", "transmission", "sort",
])

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to manage saved searches." }, { status: 401 })
  const rows = await sql`
    SELECT id, name, query_json, created_at FROM saved_searches WHERE user_id = ${user.id} ORDER BY created_at DESC
  `
  return NextResponse.json({ searches: rows.map(({ query_json, ...search }) => ({ ...search, filters: JSON.parse(query_json) })) })
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to save this search." }, { status: 401 })
  const body = await request.json() as { name?: unknown; filters?: unknown }
  const name = typeof body.name === "string" ? body.name.trim() : ""
  if (!name || name.length > 80 || !body.filters || typeof body.filters !== "object" || Array.isArray(body.filters)) {
    return NextResponse.json({ error: "Enter a search name up to 80 characters." }, { status: 400 })
  }
  const filters = Object.fromEntries(Object.entries(body.filters).filter(([key, value]) =>
    allowedFilters.has(key) && typeof value === "string" && value.length <= 120,
  ))
  try {
    const [result] = await sql<{ id: number }[]>`
      INSERT INTO saved_searches (user_id, name, query_json) VALUES (${user.id}, ${name}, ${JSON.stringify(filters)})
      RETURNING id
    `
    if (!result) throw new Error("Saved search insert did not return an ID.")
    return NextResponse.json({ id: result.id }, { status: 201 })
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ error: "You already have a saved search with that name." }, { status: 409 })
    }
    throw error
  }
}

export async function DELETE(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 })
  const body = await request.json() as { id?: unknown }
  const id = Number(body.id)
  if (!Number.isSafeInteger(id)) return NextResponse.json({ error: "Saved search ID is invalid." }, { status: 400 })
  await sql`DELETE FROM saved_searches WHERE id = ${id} AND user_id = ${user.id}`
  return NextResponse.json({ deleted: true })
}

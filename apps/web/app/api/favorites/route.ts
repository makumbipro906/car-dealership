import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/authz"
import sql from "@/lib/postgres"

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ authenticated: false, vehicleIds: [] })
  const rows = await sql<{ vehicle_id: number }[]>`
    SELECT vehicle_id FROM vehicle_favorites WHERE user_id = ${user.id} ORDER BY created_at DESC
  `
  return NextResponse.json({ authenticated: true, vehicleIds: rows.map(({ vehicle_id }) => vehicle_id) })
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to save cars to your account." }, { status: 401 })
  const body = await request.json() as { vehicleId?: unknown }
  const vehicleId = Number(body.vehicleId)
  const vehicle = await sql`
    SELECT 1 FROM vehicles v
    JOIN vehicle_availability_statuses status ON status.id = v.availability_status_id
    WHERE v.id = ${vehicleId} AND v.is_published = 1 AND status.is_available = 1
  `
  if (!Number.isSafeInteger(vehicleId) || !vehicle.length) {
    return NextResponse.json({ error: "That car is not currently available to save." }, { status: 404 })
  }
  await sql`
    INSERT INTO vehicle_favorites (user_id, vehicle_id) VALUES (${user.id}, ${vehicleId})
    ON CONFLICT (user_id, vehicle_id) DO NOTHING
  `
  return NextResponse.json({ saved: true })
}

export async function DELETE(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to manage saved cars." }, { status: 401 })
  const body = await request.json() as { vehicleId?: unknown }
  const vehicleId = Number(body.vehicleId)
  if (!Number.isSafeInteger(vehicleId)) return NextResponse.json({ error: "A valid car is required." }, { status: 400 })
  await sql`DELETE FROM vehicle_favorites WHERE user_id = ${user.id} AND vehicle_id = ${vehicleId}`
  return NextResponse.json({ saved: false })
}

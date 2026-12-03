import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/authz"
import sql from "@/lib/postgres"

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 })
  const requests = await sql`
    SELECT request.id, request.vehicle_id, request.request_type, request.preferred_at,
      request.message, request.created_at, status.name AS status, brand.name AS brand,
      vehicle.model_name, vehicle.year
    FROM vehicle_viewing_requests AS request
    JOIN workflow_statuses AS status ON status.id = request.status_id AND status.scope = request.status_scope
    JOIN vehicles AS vehicle ON vehicle.id = request.vehicle_id
    JOIN brands AS brand ON brand.id = vehicle.brand_id
    WHERE request.user_id = ${user.id} ORDER BY request.created_at DESC
  `
  return NextResponse.json({ requests })
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to request a viewing." }, { status: 401 })
  if (!user.email) return NextResponse.json({ error: "Your account must have an email address to request a viewing." }, { status: 400 })
  const body = await request.json() as { vehicleId?: unknown; preferredAt?: unknown; message?: unknown; requestType?: unknown }
  const vehicleId = Number(body.vehicleId)
  const preferredAt = typeof body.preferredAt === "string" && body.preferredAt ? body.preferredAt : null
  const message = typeof body.message === "string" ? body.message.trim() : ""
  const requestType = typeof body.requestType === "string" ? body.requestType : "viewing"
  if (!Number.isSafeInteger(vehicleId) || message.length > 1000 ||
      (preferredAt && Number.isNaN(Date.parse(preferredAt))) ||
      !["viewing", "test_drive"].includes(requestType)) {
    return NextResponse.json({ error: "Check the viewing request details and try again." }, { status: 400 })
  }

  const vehicle = await sql`
    SELECT vehicle.id FROM vehicles AS vehicle
    JOIN vehicle_availability_statuses AS availability ON availability.id = vehicle.availability_status_id
    WHERE vehicle.id = ${vehicleId} AND vehicle.is_published = 1 AND availability.is_available = 1
  `
  if (!vehicle.length) return NextResponse.json({ error: "This car is no longer available for a viewing request." }, { status: 404 })

  const [status] = await sql<{ id: number }[]>`
    SELECT id FROM workflow_statuses WHERE scope = 'viewing' AND slug = 'requested'
  `
  if (!status) throw new Error("Missing the requested viewing workflow status.")
  const [customer] = await sql<{ id: number }[]>`
    SELECT id FROM customers WHERE lower(email) = lower(${user.email}) ORDER BY id LIMIT 1
  `
  const email = user.email
  const id = await sql.begin(async transaction => {
    let customerId = customer?.id
    if (!customerId) {
      const [createdCustomer] = await transaction<{ id: number }[]>`
        INSERT INTO customers (name, email) VALUES (
          ${typeof user.user_metadata.full_name === "string" ? user.user_metadata.full_name : email},
          ${email}
        )
        RETURNING id
      `
      if (!createdCustomer) throw new Error("Customer insert did not return an ID.")
      customerId = createdCustomer.id
    }
    const [createdRequest] = await transaction<{ id: number }[]>`
      INSERT INTO vehicle_viewing_requests (
        customer_id, vehicle_id, status_id, status_scope, request_type, preferred_at, message, user_id
      ) VALUES (${customerId}, ${vehicleId}, ${status.id}, 'viewing', ${requestType}, ${preferredAt}, ${message || null}, ${user.id})
      RETURNING id
    `
    if (!createdRequest) throw new Error("Viewing request insert did not return an ID.")
    return createdRequest.id
  })
  return NextResponse.json({ id }, { status: 201 })
}

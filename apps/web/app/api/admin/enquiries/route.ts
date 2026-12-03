import { NextResponse } from "next/server"
import { requireDealershipRoles } from "@/lib/authz"
import sql from "@/lib/postgres"

export async function GET() {
  const auth = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in auth) return auth.response

  const [enquiryRows, savedSearchRows, topSaved] = await Promise.all([
    sql<
      {
        id: number
        customer_name: string
        customer_email: string | null
        customer_phone: string | null
        inquiry_type: string | null
        message: string | null
        status: string
        brand: string | null
        model: string | null
        year: number | null
        created_at: string
      }[]
    >`
      SELECT
        inquiry.id,
        customer.name AS customer_name,
        customer.email AS customer_email,
        customer.phone AS customer_phone,
        inquiry.inquiry_type,
        inquiry.message,
        status.slug AS status,
        brand.name AS brand,
        vehicle.model_name AS model,
        vehicle.year,
        inquiry.created_at
      FROM customer_inquiries AS inquiry
      JOIN customers AS customer ON customer.id = inquiry.customer_id
      JOIN workflow_statuses AS status ON status.id = inquiry.status_id AND status.scope = inquiry.status_scope
      LEFT JOIN vehicles AS vehicle ON vehicle.id = inquiry.vehicle_id
      LEFT JOIN brands AS brand ON brand.id = vehicle.brand_id
      ORDER BY inquiry.created_at DESC
      LIMIT 100
    `,
    sql<{ id: number; name: string; query_json: string; created_at: string }[]>`
      SELECT id, name, query_json, created_at
      FROM saved_searches
      ORDER BY created_at DESC
      LIMIT 50
    `,
    sql<
      {
        id: number
        brand: string
        model: string
        year: number
        price_ugx: number
        save_count: number
      }[]
    >`
      SELECT
        vehicle.id,
        brand.name AS brand,
        vehicle.model_name AS model,
        vehicle.year,
        vehicle.price_ugx,
        COUNT(favorite.user_id)::int AS save_count
      FROM vehicle_favorites AS favorite
      JOIN vehicles AS vehicle ON vehicle.id = favorite.vehicle_id
      JOIN brands AS brand ON brand.id = vehicle.brand_id
      GROUP BY vehicle.id, brand.name, vehicle.model_name, vehicle.year, vehicle.price_ugx
      ORDER BY save_count DESC, vehicle.id DESC
      LIMIT 8
    `,
  ])

  const savedSearches = savedSearchRows.map((search) => {
    let filters: Record<string, string> = {}
    try {
      filters = JSON.parse(search.query_json) as Record<string, string>
    } catch {
      filters = {}
    }
    return {
      id: search.id,
      name: search.name,
      filters,
      created_at: search.created_at,
    }
  })

  return NextResponse.json({ enquiries: enquiryRows, savedSearches, topSaved })
}

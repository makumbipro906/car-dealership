import { NextResponse } from "next/server"
import { requireDealershipRoles } from "@/lib/authz"
import sql from "@/lib/postgres"

export async function GET() {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response

  const [
    [inventoryStats],
    categoryBreakdown,
    viewingStatusRows,
    submissionStatusRows,
    topSavedVehicles,
    recentSavedSearches,
  ] = await Promise.all([
    sql<
      {
        total: number
        published: number
        drafts: number
        featured: number
        available: number
        reserved: number
        sold: number
        total_published_value_ugx: string
        total_available_value_ugx: string
      }[]
    >`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE v.is_published = 1)::int AS published,
        COUNT(*) FILTER (WHERE v.is_published = 0)::int AS drafts,
        COUNT(*) FILTER (WHERE v.is_featured = 1 AND v.is_published = 1)::int AS featured,
        COUNT(*) FILTER (WHERE s.slug = 'available')::int AS available,
        COUNT(*) FILTER (WHERE s.slug = 'reserved')::int AS reserved,
        COUNT(*) FILTER (WHERE s.slug = 'sold')::int AS sold,
        COALESCE(SUM(CASE WHEN v.is_published = 1 THEN v.price_ugx::bigint ELSE 0 END), 0)::text AS total_published_value_ugx,
        COALESCE(SUM(CASE WHEN v.is_published = 1 AND s.slug = 'available' THEN v.price_ugx::bigint ELSE 0 END), 0)::text AS total_available_value_ugx
      FROM vehicles AS v
      JOIN vehicle_availability_statuses AS s ON s.id = v.availability_status_id
    `,
    sql<
      {
        category_name: string
        slug: string
        total_count: number
        available_count: number
      }[]
    >`
      SELECT
        c.name AS category_name,
        c.slug,
        COUNT(v.id)::int AS total_count,
        COUNT(v.id) FILTER (WHERE v.is_published = 1 AND s.slug = 'available')::int AS available_count
      FROM vehicle_categories AS c
      JOIN vehicles AS v ON v.primary_category_id = c.id
      JOIN vehicle_availability_statuses AS s ON s.id = v.availability_status_id
      GROUP BY c.id, c.name, c.slug, c.sort_order
      ORDER BY total_count DESC, c.sort_order ASC
      LIMIT 6
    `,
    sql<{ slug: string; count: number }[]>`
      SELECT ws.slug, COUNT(vr.id)::int AS count
      FROM workflow_statuses AS ws
      LEFT JOIN vehicle_viewing_requests AS vr
        ON vr.status_id = ws.id AND vr.status_scope = ws.scope
      WHERE ws.scope = 'viewing'
      GROUP BY ws.slug
    `,
    sql<{ status: string; count: number }[]>`
      SELECT status, COUNT(*)::int AS count
      FROM vehicle_submissions
      GROUP BY status
    `,
    sql<
      {
        id: number
        brand: string
        model: string
        year: number
        price_ugx: number
        availability: string
        save_count: number
      }[]
    >`
      SELECT
        v.id,
        b.name AS brand,
        v.model_name AS model,
        v.year,
        v.price_ugx,
        s.slug AS availability,
        COUNT(f.user_id)::int AS save_count
      FROM vehicle_favorites AS f
      JOIN vehicles AS v ON v.id = f.vehicle_id
      JOIN brands AS b ON b.id = v.brand_id
      JOIN vehicle_availability_statuses AS s ON s.id = v.availability_status_id
      GROUP BY v.id, b.name, v.model_name, v.year, v.price_ugx, s.slug
      ORDER BY save_count DESC, v.id DESC
      LIMIT 5
    `,
    sql<
      {
        id: number
        name: string
        query_json: string
        created_at: string
      }[]
    >`
      SELECT id, name, query_json, created_at
      FROM saved_searches
      ORDER BY created_at DESC
      LIMIT 8
    `,
  ])

  const viewingCounts = {
    total: 0,
    requested: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  }
  for (const row of viewingStatusRows) {
    viewingCounts.total += row.count
    if (row.slug in viewingCounts) {
      viewingCounts[row.slug as keyof typeof viewingCounts] = row.count
    }
  }

  const submissionCounts = {
    total: 0,
    pending_review: 0,
    contacted: 0,
    offer_sent: 0,
    seller_accepted: 0,
    seller_declined: 0,
    listing_in_progress: 0,
    listed: 0,
    declined: 0,
  }
  for (const row of submissionStatusRows) {
    submissionCounts.total += row.count
    if (row.status in submissionCounts) {
      submissionCounts[row.status as keyof typeof submissionCounts] = row.count
    }
  }

  return NextResponse.json({
    inventoryStats: {
      total: inventoryStats?.total ?? 0,
      published: inventoryStats?.published ?? 0,
      drafts: inventoryStats?.drafts ?? 0,
      featured: inventoryStats?.featured ?? 0,
      available: inventoryStats?.available ?? 0,
      reserved: inventoryStats?.reserved ?? 0,
      sold: inventoryStats?.sold ?? 0,
      totalPublishedValueUgx: Number(
        inventoryStats?.total_published_value_ugx ?? 0
      ),
      totalAvailableValueUgx: Number(
        inventoryStats?.total_available_value_ugx ?? 0
      ),
    },
    categoryBreakdown,
    viewingStats: viewingCounts,
    submissionStats: submissionCounts,
    topSavedVehicles,
    recentSavedSearches: recentSavedSearches.map((search) => {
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
    }),
  })
}

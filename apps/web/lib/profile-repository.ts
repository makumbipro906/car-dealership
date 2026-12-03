import "server-only"

import { getPublishedVehiclesByIds } from "./vehicle-repository"
import sql from "./postgres"

type SavedSearchRow = {
  id: number
  name: string
  query_json: string
  created_at: string
}

export async function getProfileActivity(userId: string) {
  const [submissions, viewings, favoriteIds, savedSearches] = await Promise.all(
    [
      sql`
      SELECT id, intent, status, make, model, year, asking_price_ugx,
        offer_price_ugx, seller_message, created_at
      FROM vehicle_submissions WHERE owner_id = ${userId} ORDER BY created_at DESC
    `,
      sql`
      SELECT request.id, request.vehicle_id, request.request_type, request.preferred_at,
        request.created_at, status.name AS status, brand.name AS brand, vehicle.model_name, vehicle.year
      FROM vehicle_viewing_requests AS request
      JOIN workflow_statuses AS status ON status.id = request.status_id AND status.scope = request.status_scope
      JOIN vehicles AS vehicle ON vehicle.id = request.vehicle_id
      JOIN brands AS brand ON brand.id = vehicle.brand_id
      WHERE request.user_id = ${userId} ORDER BY request.created_at DESC
    `,
      sql<{ vehicle_id: number }[]>`
      SELECT vehicle_id FROM vehicle_favorites WHERE user_id = ${userId}
    `,
      sql<SavedSearchRow[]>`
      SELECT id, name, query_json, created_at FROM saved_searches WHERE user_id = ${userId} ORDER BY created_at DESC
    `,
    ]
  )
  const favorites = await getPublishedVehiclesByIds(
    favoriteIds.map(({ vehicle_id }) => vehicle_id)
  )

  return {
    submissions,
    viewings,
    favorites,
    savedSearches: savedSearches.map(({ query_json, ...search }) => ({
      ...search,
      filters: JSON.parse(query_json) as Record<string, string>,
    })),
  }
}

import "server-only"

import { cache } from "react"
import type { Vehicle } from "@/components/dealership-data"
import sql from "./postgres"

type VehicleRow = {
  id: number
  model_name: string
  trim: string | null
  brand: string
  category: string
  category_name: string
  year: number
  price_ugx: number
  mileage_km: number | null
  engine_capacity_cc: number | null
  seating_capacity: number | null
  exterior_color: string | null
  description: string | null
  fuel: string | null
  transmission: string | null
  drivetrain: string | null
  condition: Vehicle["condition"] | null
  location: string | null
  is_sample: number
}

const inventoryQuery = `
  SELECT v.id, v.model_name, v.trim, b.name AS brand,
    primary_category.slug AS category, primary_category.name AS category_name,
    v.year, v.price_ugx, v.mileage_km, v.engine_capacity_cc, v.seating_capacity,
    v.exterior_color, v.description, fuel.name AS fuel, transmission.name AS transmission,
    drivetrain.name AS drivetrain, condition.name AS condition,
    location.district AS location, v.is_sample
  FROM vehicles AS v
  JOIN brands AS b ON b.id = v.brand_id
  JOIN vehicle_categories AS primary_category ON primary_category.id = v.primary_category_id
  JOIN vehicle_availability_statuses AS availability ON availability.id = v.availability_status_id
  LEFT JOIN vehicle_fuel_types AS fuel ON fuel.id = v.fuel_type_id
  LEFT JOIN vehicle_transmissions AS transmission ON transmission.id = v.transmission_id
  LEFT JOIN vehicle_drivetrains AS drivetrain ON drivetrain.id = v.drivetrain_id
  LEFT JOIN vehicle_conditions AS condition ON condition.id = v.condition_id
  LEFT JOIN vehicle_locations AS location ON location.id = v.location_id
  WHERE v.is_published = 1 AND availability.is_available = 1`

async function mapVehicleRows(rows: VehicleRow[]): Promise<Vehicle[]> {
  if (!rows.length) return []
  const ids = rows.map((row) => row.id)
  const [images, categories, specificationRows] = await Promise.all([
    sql`
      SELECT vehicle_id, image_url FROM vehicle_images
      WHERE vehicle_id = ANY(${ids})
      ORDER BY vehicle_id, is_primary DESC, sort_order, id
    `,
    sql`
      SELECT assignment.vehicle_id, category.slug
      FROM vehicle_category_assignments AS assignment
      JOIN vehicle_categories AS category ON category.id = assignment.category_id
      WHERE assignment.vehicle_id = ANY(${ids})
      UNION
      SELECT vehicles.id AS vehicle_id, primary_category.slug
      FROM vehicles
      JOIN vehicle_categories AS primary_category ON primary_category.id = vehicles.primary_category_id
      WHERE vehicles.id = ANY(${ids})
    `,
    sql`
      SELECT specification.vehicle_id, definition.slug, definition.value_type,
        specification.value_text, specification.value_numeric
      FROM vehicle_specifications AS specification
      JOIN vehicle_specification_definitions AS definition ON definition.id = specification.specification_id
      WHERE specification.vehicle_id = ANY(${ids})
        AND definition.is_active = 1 AND definition.is_filterable = 1
    `,
  ])

  const imageByVehicle = new Map<number, string[]>()
  for (const image of images) {
    const urls = imageByVehicle.get(image.vehicle_id) ?? []
    urls.push(image.image_url)
    imageByVehicle.set(image.vehicle_id, urls)
  }

  const categoriesByVehicle = new Map<number, string[]>()
  for (const category of categories) {
    const slugs = categoriesByVehicle.get(category.vehicle_id) ?? []
    slugs.push(category.slug)
    categoriesByVehicle.set(category.vehicle_id, slugs)
  }

  const specificationsByVehicle = new Map<
    number,
    Record<string, string | number | boolean>
  >()
  for (const item of specificationRows) {
    let value: string | number | boolean | undefined
    if (item.value_type === "boolean") {
      value =
        item.value_numeric !== null
          ? item.value_numeric !== 0
          : ["true", "1", "yes"].includes(
              item.value_text?.trim().toLowerCase() ?? ""
            )
    } else if (item.value_type === "integer" || item.value_type === "decimal") {
      const numeric =
        item.value_numeric ??
        (item.value_text === null ? Number.NaN : Number(item.value_text))
      if (Number.isFinite(numeric)) value = numeric
    } else {
      value = item.value_text ?? item.value_numeric ?? undefined
    }
    if (value === undefined) continue
    const values = specificationsByVehicle.get(item.vehicle_id) ?? {}
    values[item.slug] = value
    specificationsByVehicle.set(item.vehicle_id, values)
  }

  return rows.map((row) => {
    const gallery = imageByVehicle.get(row.id) ?? []
    const title = `${row.brand} ${row.model_name}${row.trim ? ` ${row.trim}` : ""}`
    return {
      id: row.id,
      title,
      brand: row.brand,
      primaryCategory: row.category,
      categories: categoriesByVehicle.get(row.id) ?? [row.category],
      year: row.year,
      price: row.price_ugx,
      mileage:
        row.mileage_km === null
          ? "Not provided"
          : `${row.mileage_km.toLocaleString("en-US")} km`,
      mileageKm: row.mileage_km ?? undefined,
      fuel: row.fuel ?? "Not specified",
      transmission: row.transmission ?? "Not specified",
      drivetrain: row.drivetrain ?? undefined,
      category: row.category_name,
      image: gallery[0] ?? "",
      gallery,
      badge: row.is_sample ? "Sample listing" : undefined,
      location: row.location ?? undefined,
      condition: row.condition ?? undefined,
      engineCapacityCc: row.engine_capacity_cc ?? undefined,
      seatingCapacity: row.seating_capacity ?? undefined,
      exteriorColor: row.exterior_color ?? undefined,
      specifications: specificationsByVehicle.get(row.id),
      description: row.description ?? undefined,
    }
  })
}

export async function getPublishedVehicles(): Promise<Vehicle[]> {
  const rows = await sql<VehicleRow[]>`
    ${sql.unsafe(inventoryQuery)}
    ORDER BY v.is_featured DESC, v.listed_at DESC, v.id DESC
  `
  return mapVehicleRows(rows)
}

export async function getPublishedVehiclesByIds(
  ids: number[]
): Promise<Vehicle[]> {
  const vehicleIds = [
    ...new Set(ids.filter((id) => Number.isSafeInteger(id) && id > 0)),
  ]
  if (!vehicleIds.length) return []

  const rows = await sql<VehicleRow[]>`
    ${sql.unsafe(inventoryQuery)}
      AND v.id = ANY(${vehicleIds})
    ORDER BY v.is_featured DESC, v.listed_at DESC, v.id DESC
  `
  return mapVehicleRows(rows)
}

export const getPublishedVehicle = cache(async (id: number) => {
  const rows = await sql<VehicleRow[]>`
    ${sql.unsafe(inventoryQuery)} AND v.id = ${id}
  `
  return (await mapVehicleRows(rows))[0]
})

export async function getSimilarPublishedVehicles({
  vehicleId,
  brand,
  category,
}: {
  vehicleId: number
  brand: string
  category: string
}): Promise<Vehicle[]> {
  const rows = await sql<VehicleRow[]>`
    ${sql.unsafe(inventoryQuery)} AND v.id <> ${vehicleId}
    ORDER BY
      CASE WHEN b.name = ${brand} THEN 2 ELSE 0 END
      + CASE WHEN primary_category.slug = ${category} THEN 1 ELSE 0 END DESC,
      v.is_featured DESC, v.listed_at DESC, v.id DESC
    LIMIT 3
  `
  return mapVehicleRows(rows)
}

async function getLookupFacets(
  table:
    | "vehicle_fuel_types"
    | "vehicle_transmissions"
    | "vehicle_drivetrains"
    | "vehicle_conditions",
  vehicleForeignKey: string
) {
  return sql<Array<{ name: string; slug: string; count: number }>>`
    SELECT catalog.name, catalog.slug, COUNT(vehicle.id)::int AS count
    FROM ${sql(table)} AS catalog
    LEFT JOIN vehicles AS vehicle
      ON vehicle.${sql.unsafe(vehicleForeignKey)} = catalog.id
      AND vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    WHERE catalog.is_active = 1
    GROUP BY catalog.id
    ORDER BY catalog.sort_order, catalog.name
  `
}

export async function getInventoryFacets() {
  const specificationRowsPromise = sql`
    SELECT definition.name, definition.slug, definition.unit, definition.value_type,
      specification.value_text, specification.value_numeric,
      COUNT(DISTINCT vehicle.id)::int AS count
    FROM vehicle_specification_definitions AS definition
    LEFT JOIN vehicle_specifications AS specification ON specification.specification_id = definition.id
    LEFT JOIN vehicles AS vehicle
      ON vehicle.id = specification.vehicle_id
      AND vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    WHERE definition.is_active = 1 AND definition.is_filterable = 1
    GROUP BY definition.id, specification.value_text, specification.value_numeric
    ORDER BY definition.sort_order, definition.name, specification.value_text, specification.value_numeric
  `
  const specificationListingCountPromise = sql<[{ count: number }]>`
    SELECT COUNT(*)::int AS count
    FROM vehicles AS vehicle
    WHERE vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
  `
  const brandsPromise = sql<
    Array<{ name: string; slug: string; count: number }>
  >`
    SELECT brand.name, brand.slug, COUNT(vehicle.id)::int AS count
    FROM brands AS brand
    LEFT JOIN vehicles AS vehicle
      ON vehicle.brand_id = brand.id
      AND vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    WHERE brand.is_active = 1
    GROUP BY brand.id
    ORDER BY brand.name
  `
  const categoriesPromise = sql<
    Array<{
      name: string
      slug: string
      group_name: string
      group_sort_order: number
      count: number
    }>
  >`
    WITH category_inventory AS (
      SELECT vehicle.id AS vehicle_id, vehicle.primary_category_id AS category_id
      FROM vehicles AS vehicle
      WHERE vehicle.is_published = 1
        AND vehicle.availability_status_id IN (
          SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
        )
      UNION
      SELECT assignment.vehicle_id, assignment.category_id
      FROM vehicle_category_assignments AS assignment
      JOIN vehicles AS vehicle ON vehicle.id = assignment.vehicle_id
      WHERE vehicle.is_published = 1
        AND vehicle.availability_status_id IN (
          SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
        )
    )
    SELECT category.name, category.slug, category_group.name AS group_name,
      category_group.sort_order AS group_sort_order,
      COUNT(DISTINCT category_inventory.vehicle_id)::int AS count
    FROM vehicle_categories AS category
    JOIN vehicle_category_groups AS category_group ON category_group.id = category.group_id
    LEFT JOIN category_inventory ON category_inventory.category_id = category.id
    WHERE category.is_active = 1 AND category_group.is_active = 1
    GROUP BY category.id, category_group.name, category_group.sort_order
    ORDER BY category_group.sort_order, category.sort_order, category.name
  `
  const locationsPromise = sql<
    Array<{ name: string; region: string; count: number }>
  >`
    SELECT location.district AS name, location.region, COUNT(vehicle.id)::int AS count
    FROM vehicle_locations AS location
    LEFT JOIN vehicles AS vehicle
      ON vehicle.location_id = location.id
      AND vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    GROUP BY location.id
    ORDER BY location.region, location.district
  `
  const fuelTypesPromise = getLookupFacets("vehicle_fuel_types", "fuel_type_id")
  const transmissionsPromise = getLookupFacets(
    "vehicle_transmissions",
    "transmission_id"
  )
  const drivetrainsPromise = getLookupFacets(
    "vehicle_drivetrains",
    "drivetrain_id"
  )
  const conditionsPromise = getLookupFacets("vehicle_conditions", "condition_id")
  const yearsPromise = sql<Array<{ value: number; count: number }>>`
    SELECT vehicle.year AS value, COUNT(*)::int AS count
    FROM vehicles AS vehicle
    WHERE vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    GROUP BY vehicle.year
    ORDER BY vehicle.year DESC
  `
  const seatsPromise = sql<Array<{ value: number; count: number }>>`
    SELECT vehicle.seating_capacity AS value, COUNT(*)::int AS count
    FROM vehicles AS vehicle
    WHERE vehicle.seating_capacity IS NOT NULL
      AND vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    GROUP BY vehicle.seating_capacity
    ORDER BY vehicle.seating_capacity
  `
  const colorsPromise = sql<Array<{ value: string; count: number }>>`
    SELECT MIN(trim(vehicle.exterior_color)) AS value, COUNT(*)::int AS count
    FROM vehicles AS vehicle
    WHERE vehicle.exterior_color IS NOT NULL
      AND trim(vehicle.exterior_color) <> ''
      AND vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
    GROUP BY lower(trim(vehicle.exterior_color))
    ORDER BY lower(MIN(trim(vehicle.exterior_color)))
  `
  const unspecifiedPromise = sql<
    [
      Record<
        | "fuel"
        | "transmission"
        | "drivetrain"
        | "condition"
        | "location"
        | "color"
        | "mileage"
        | "engine_capacity"
        | "seats",
        number
      >,
    ]
  >`
    SELECT
      COUNT(CASE WHEN vehicle.fuel_type_id IS NULL THEN 1 END)::int AS fuel,
      COUNT(CASE WHEN vehicle.transmission_id IS NULL THEN 1 END)::int AS transmission,
      COUNT(CASE WHEN vehicle.drivetrain_id IS NULL THEN 1 END)::int AS drivetrain,
      COUNT(CASE WHEN vehicle.condition_id IS NULL THEN 1 END)::int AS condition,
      COUNT(CASE WHEN vehicle.location_id IS NULL THEN 1 END)::int AS location,
      COUNT(CASE WHEN vehicle.exterior_color IS NULL OR trim(vehicle.exterior_color) = '' THEN 1 END)::int AS color,
      COUNT(CASE WHEN vehicle.mileage_km IS NULL THEN 1 END)::int AS mileage,
      COUNT(CASE WHEN vehicle.engine_capacity_cc IS NULL THEN 1 END)::int AS engine_capacity,
      COUNT(CASE WHEN vehicle.seating_capacity IS NULL THEN 1 END)::int AS seats
    FROM vehicles AS vehicle
    WHERE vehicle.is_published = 1
      AND vehicle.availability_status_id IN (
        SELECT id FROM vehicle_availability_statuses WHERE is_available = 1
      )
  `

  const [
    specificationRows,
    specificationListingCount,
    brands,
    categories,
    locations,
    fuelTypes,
    transmissions,
    drivetrains,
    conditions,
    years,
    seats,
    colors,
    unspecified,
  ] = await Promise.all([
    specificationRowsPromise,
    specificationListingCountPromise,
    brandsPromise,
    categoriesPromise,
    locationsPromise,
    fuelTypesPromise,
    transmissionsPromise,
    drivetrainsPromise,
    conditionsPromise,
    yearsPromise,
    seatsPromise,
    colorsPromise,
    unspecifiedPromise,
  ])

  const specificationFacets = new Map<
    string,
    {
      name: string
      slug: string
      unit: string | null
      valueType: string | null
      options: Array<{ value: string; count: number }>
      unspecifiedCount: number
    }
  >()
  for (const row of specificationRows) {
    let facet = specificationFacets.get(row.slug)
    if (!facet) {
      facet = {
        name: row.name,
        slug: row.slug,
        unit: row.unit,
        valueType: row.value_type,
        options: [],
        unspecifiedCount: specificationListingCount[0].count,
      }
      specificationFacets.set(row.slug, facet)
    }
    let value =
      row.value_numeric !== null ? String(row.value_numeric) : row.value_text
    if (row.value_type === "boolean" && value !== null) {
      value =
        row.value_numeric !== null
          ? row.value_numeric !== 0
            ? "true"
            : "false"
          : ["1", "true", "yes"].includes(value.trim().toLowerCase())
            ? "true"
            : "false"
    }
    if (value !== null) {
      facet.options.push({ value, count: row.count })
      facet.unspecifiedCount -= row.count
    }
  }

  return {
    brands,
    categories,
    locations,
    fuelTypes,
    transmissions,
    drivetrains,
    conditions,
    years,
    seats,
    colors,
    specifications: [...specificationFacets.values()],
    unspecified: unspecified[0],
  }
}

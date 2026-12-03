import "server-only"

import { randomUUID } from "node:crypto"
import { readFile, unlink, writeFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { getListingUploadsPath, getPrivateUploadsPath } from "@/lib/database"
import sql from "@/lib/postgres"

export type ListingInput = {
  id?: unknown
  brand?: unknown
  model?: unknown
  trim?: unknown
  category?: unknown
  year?: unknown
  priceUgx?: unknown
  mileageKm?: unknown
  engineCapacityCc?: unknown
  seatingCapacity?: unknown
  exteriorColor?: unknown
  fuel?: unknown
  transmission?: unknown
  drivetrain?: unknown
  condition?: unknown
  location?: unknown
  imageUrls?: unknown
  description?: unknown
  isPublished?: unknown
  isFeatured?: unknown
  availability?: unknown
  sourceSubmissionId?: unknown
  sourceSubmissionImageIds?: unknown
}

type CurrentVehicle = {
  id: number
  brand: string
  category: string
  fuel: string | null
  transmission: string | null
  drivetrain: string | null
  condition: string | null
  location: string | null
  availability: string
  model_name: string
  trim: string | null
  year: number
  price_ugx: number
  mileage_km: number | null
  engine_capacity_cc: number | null
  seating_capacity: number | null
  exterior_color: string | null
  description: string | null
  is_published: number
  is_featured: number
  source_submission_id: string | null
}

const maxListingPhotos = 10
const maxListingPhotoSize = 8 * 1024 * 1024
const maxListingPhotoTotalSize = 20 * 1024 * 1024
const listingPhotoExtensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
])
const listingImagePathPattern =
  /^\/api\/listing-images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp)$/

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback
}

function isValidListingImage(type: string, bytes: Buffer) {
  if (type === "image/jpeg")
    return (
      bytes.length > 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    )
  if (type === "image/png")
    return bytes
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  if (type === "image/webp")
    return (
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
    )
  return false
}

function optionalPositiveInt(
  value: unknown,
  current: number | null | undefined,
  max: number
) {
  const raw = value === undefined ? current : value
  if (raw === "" || raw === null || raw === undefined) return null
  const num = Number(raw)
  if (!Number.isSafeInteger(num) || num < 1 || num > max) return Number.NaN
  return num
}

function validateImageUrls(value: unknown, fallback: string[]) {
  if (value === undefined) return fallback
  if (
    !Array.isArray(value) ||
    value.length > maxListingPhotos ||
    value.some((item) => typeof item !== "string")
  ) {
    return null
  }
  const urls = value.map((item) => (item as string).trim())
  if (
    urls.some((url) => {
      if (listingImagePathPattern.test(url)) return false
      try {
        return new URL(url).protocol !== "https:"
      } catch {
        return true
      }
    })
  ) {
    return null
  }
  return urls
}

async function resolveLookup(
  table:
    | "vehicle_fuel_types"
    | "vehicle_transmissions"
    | "vehicle_drivetrains"
    | "vehicle_conditions",
  value: string
) {
  if (!value) return []
  return sql<{ id: number }[]>`
    SELECT id FROM ${sql(table)} WHERE lower(name) = lower(${value}) AND is_active = 1
  `
}

export async function listAdminInventory() {
  return sql`
    SELECT vehicle.id, vehicle.source_submission_id, brand.name AS brand, vehicle.model_name AS model, vehicle.trim,
      vehicle.year, vehicle.price_ugx, vehicle.mileage_km, vehicle.engine_capacity_cc,
      vehicle.seating_capacity, vehicle.exterior_color, vehicle.description,
      vehicle.is_published, vehicle.is_featured, vehicle.is_sample,
      vehicle.listed_at, vehicle.updated_at, availability.slug AS availability,
      category.slug AS category, category.name AS category_name,
      location.district AS location, fuel.name AS fuel,
      transmission.name AS transmission, drivetrain.name AS drivetrain,
      condition.name AS condition,
      (SELECT image_url FROM vehicle_images WHERE vehicle_id = vehicle.id ORDER BY is_primary DESC, sort_order, id LIMIT 1) AS image,
      (SELECT string_agg(image_url, chr(10) ORDER BY is_primary DESC, sort_order, id)
        FROM vehicle_images WHERE vehicle_id = vehicle.id) AS image_urls,
      (SELECT COUNT(*)::int FROM vehicle_favorites WHERE vehicle_id = vehicle.id) AS favorite_count
    FROM vehicles AS vehicle
    JOIN brands AS brand ON brand.id = vehicle.brand_id
    JOIN vehicle_categories AS category ON category.id = vehicle.primary_category_id
    JOIN vehicle_availability_statuses AS availability ON availability.id = vehicle.availability_status_id
    LEFT JOIN vehicle_locations AS location ON location.id = vehicle.location_id
    LEFT JOIN vehicle_fuel_types AS fuel ON fuel.id = vehicle.fuel_type_id
    LEFT JOIN vehicle_transmissions AS transmission ON transmission.id = vehicle.transmission_id
    LEFT JOIN vehicle_drivetrains AS drivetrain ON drivetrain.id = vehicle.drivetrain_id
    LEFT JOIN vehicle_conditions AS condition ON condition.id = vehicle.condition_id
    ORDER BY vehicle.updated_at DESC, vehicle.id DESC
  `
}

export async function saveAdminListing(
  input: ListingInput,
  id?: number,
  photos: File[] = [],
  actorEmail = "",
  actorRole: "super_admin" | "admin" | "sales" | "workshop" = "sales"
) {
  const [current] = id
    ? await sql<CurrentVehicle[]>`
        SELECT vehicle.*, brand.name AS brand, category.slug AS category,
          fuel.name AS fuel, transmission.name AS transmission, drivetrain.name AS drivetrain,
          condition.name AS condition, location.district AS location, availability.slug AS availability
        FROM vehicles AS vehicle
        JOIN brands AS brand ON brand.id = vehicle.brand_id
        JOIN vehicle_categories AS category ON category.id = vehicle.primary_category_id
        JOIN vehicle_availability_statuses AS availability ON availability.id = vehicle.availability_status_id
        LEFT JOIN vehicle_fuel_types AS fuel ON fuel.id = vehicle.fuel_type_id
        LEFT JOIN vehicle_transmissions AS transmission ON transmission.id = vehicle.transmission_id
        LEFT JOIN vehicle_drivetrains AS drivetrain ON drivetrain.id = vehicle.drivetrain_id
        LEFT JOIN vehicle_conditions AS condition ON condition.id = vehicle.condition_id
        LEFT JOIN vehicle_locations AS location ON location.id = vehicle.location_id
        WHERE vehicle.id = ${id}
      `
    : []
  if (id && !current)
    return NextResponse.json({ error: "Vehicle not found." }, { status: 404 })

  const brandName = text(input.brand, current?.brand)
  const model = text(input.model, current?.model_name)
  const categorySlug = text(input.category, current?.category)
  const year = Number(input.year ?? current?.year)
  const price = Number(input.priceUgx ?? current?.price_ugx)
  const mileageValue =
    input.mileageKm === undefined ? current?.mileage_km : input.mileageKm
  const mileage =
    mileageValue === "" || mileageValue === null ? null : Number(mileageValue)
  const engineCapacityCc = optionalPositiveInt(
    input.engineCapacityCc,
    current?.engine_capacity_cc,
    20000
  )
  const seatingCapacity = optionalPositiveInt(
    input.seatingCapacity,
    current?.seating_capacity,
    100
  )
  const exteriorColor =
    text(input.exteriorColor, current?.exterior_color ?? "") || null
  const fuelName = text(input.fuel, current?.fuel ?? "")
  const transmissionName = text(input.transmission, current?.transmission ?? "")
  const drivetrainName = text(input.drivetrain, current?.drivetrain ?? "")
  const conditionName = text(input.condition, current?.condition ?? "")
  const locationName = text(input.location, current?.location ?? "")
  const description = text(input.description, current?.description ?? "")
  if (
    input.sourceSubmissionId !== undefined &&
    typeof input.sourceSubmissionId !== "string"
  ) {
    return NextResponse.json({ error: "Source submission is invalid." }, { status: 400 })
  }
  const sourceSubmissionId =
    text(input.sourceSubmissionId) || current?.source_submission_id || null
  if (
    id &&
    sourceSubmissionId &&
    current?.source_submission_id !== sourceSubmissionId
  ) {
    return NextResponse.json(
      { error: "A seller submission can only be linked when its draft is created." },
      { status: 400 }
    )
  }
  const sourcePhotoIdsValue = input.sourceSubmissionImageIds
  if (
    sourcePhotoIdsValue !== undefined &&
    (!Array.isArray(sourcePhotoIdsValue) ||
      sourcePhotoIdsValue.some(
        (photoId) => !Number.isSafeInteger(photoId) || Number(photoId) < 1
      ) ||
      new Set(sourcePhotoIdsValue).size !== sourcePhotoIdsValue.length)
  ) {
    return NextResponse.json({ error: "Selected seller photos are invalid." }, { status: 400 })
  }
  const sourcePhotoIds = (sourcePhotoIdsValue ?? []) as number[]
  if (sourcePhotoIds.length > maxListingPhotos) {
    return NextResponse.json({ error: "Choose no more than 10 seller photos." }, { status: 400 })
  }
  if (sourcePhotoIds.length && !sourceSubmissionId) {
    return NextResponse.json({ error: "Choose a source submission for seller photos." }, { status: 400 })
  }
  const [sourceSubmission] = sourceSubmissionId
    ? await sql<{
        status: string
        photo_use_consent: boolean
        verification_checklist: Record<string, boolean>
      }[]>`
        SELECT status, photo_use_consent, verification_checklist
        FROM vehicle_submissions WHERE id = ${sourceSubmissionId}
      `
    : []
  if (sourceSubmissionId && !sourceSubmission) {
    return NextResponse.json({ error: "Source vehicle submission was not found." }, { status: 404 })
  }
  const isExistingSource = current?.source_submission_id === sourceSubmissionId
  if (id && isExistingSource && sourcePhotoIds.length) {
    return NextResponse.json(
      { error: "Seller photos can only be selected when creating the linked draft." },
      { status: 400 }
    )
  }
  if (
    sourceSubmission &&
    !isExistingSource &&
    !["seller_accepted", "listing_in_progress"].includes(sourceSubmission.status)
  ) {
    return NextResponse.json(
      { error: "The seller must accept the offer before a listing can be created." },
      { status: 409 }
    )
  }
  if (sourcePhotoIds.length && !sourceSubmission?.photo_use_consent) {
    return NextResponse.json(
      { error: "The seller has not consented to public use of these photos." },
      { status: 403 }
    )
  }
  const currentImages = current
    ? await sql<{ image_url: string }[]>`
        SELECT image_url FROM vehicle_images WHERE vehicle_id = ${current.id}
        ORDER BY is_primary DESC, sort_order, id
      `
    : []
  const suppliedImageUrls = validateImageUrls(
    input.imageUrls,
    currentImages.map((row) => row.image_url)
  )
  const uploadedPhotoCount = photos.length + sourcePhotoIds.length
  if (
    !suppliedImageUrls ||
    uploadedPhotoCount + suppliedImageUrls.length > maxListingPhotos
  ) {
    return NextResponse.json(
      { error: "Use valid HTTPS photo URLs and no more than 10 listing photos." },
      { status: 400 }
    )
  }
  const sourceImages = sourceSubmissionId && sourcePhotoIds.length
    ? await Promise.all(sourcePhotoIds.map(async (photoId) => {
        const [image] = await sql<{ storage_key: string; content_type: string }[]>`
          SELECT storage_key, content_type
          FROM vehicle_submission_images
          WHERE id = ${photoId} AND submission_id = ${sourceSubmissionId}
        `
        return image ? { ...image, id: photoId } : null
      }))
    : []
  if (sourceImages.some((image) => image === null)) {
    return NextResponse.json(
      { error: "One or more selected photos do not belong to this submission." },
      { status: 400 }
    )
  }
  const privateRoot = path.resolve(getPrivateUploadsPath())
  const preparedSourcePhotos = await Promise.all(
    sourceImages.map(async (image) => {
      if (!image) return null
      const filePath = path.resolve(privateRoot, image.storage_key)
      if (!filePath.startsWith(`${privateRoot}${path.sep}`)) {
        throw new Error("Stored seller photo path is invalid.")
      }
      const bytes = await readFile(filePath)
      if (
        bytes.length > maxListingPhotoSize ||
        !listingPhotoExtensions.has(image.content_type) ||
        !isValidListingImage(image.content_type, bytes)
      ) {
        throw new Error("A selected seller photo is no longer a valid listing image.")
      }
      return { type: image.content_type, bytes, sourceImageId: image.id }
    })
  )
  const validSourcePhotos = preparedSourcePhotos.filter(
    (photo): photo is NonNullable<typeof photo> => photo !== null
  )
  if (
    photos.some(
      (photo) =>
        photo.size > maxListingPhotoSize ||
        !listingPhotoExtensions.has(photo.type)
    )
  ) {
    return NextResponse.json(
      { error: "Uploaded photos must be JPG, PNG or WebP files up to 8 MB each." },
      { status: 400 }
    )
  }
  const uploadedPhotoTotalSize =
    photos.reduce((total, photo) => total + photo.size, 0) +
    validSourcePhotos.reduce((total, photo) => total + photo.bytes.length, 0)
  if (uploadedPhotoTotalSize > maxListingPhotoTotalSize) {
    return NextResponse.json(
      { error: "All uploaded and selected seller photos must total 20 MB or less." },
      { status: 413 }
    )
  }
  const availability = text(
    input.availability,
    current?.availability ?? "available"
  )
  const published =
    input.isPublished === undefined
      ? Number(current?.is_published ?? 0)
      : input.isPublished === true
        ? 1
        : input.isPublished === false
          ? 0
          : -1
  const featured =
    input.isFeatured === undefined
      ? Number(current?.is_featured ?? 0)
      : input.isFeatured === true
        ? 1
        : input.isFeatured === false
          ? 0
          : -1

  if (
    !brandName ||
    brandName.length > 100 ||
    !model ||
    model.length > 100 ||
    !Number.isInteger(year) ||
    year < 1886 ||
    year > new Date().getFullYear() + 1 ||
    !Number.isSafeInteger(price) ||
    price < 0 ||
    (mileage !== null && (!Number.isSafeInteger(mileage) || mileage < 0)) ||
    Number.isNaN(engineCapacityCc) ||
    Number.isNaN(seatingCapacity) ||
    (exteriorColor && exteriorColor.length > 60) ||
    description.length > 5000 ||
    (!suppliedImageUrls.length && !photos.length && !sourcePhotoIds.length) ||
    !["available", "reserved", "sold"].includes(availability) ||
    published < 0 ||
    featured < 0
  ) {
    return NextResponse.json(
      {
        error:
          "Check the listing details and add at least one valid vehicle photo.",
      },
      { status: 400 }
    )
  }

  const [
    brand,
    category,
    fuel,
    transmission,
    drivetrain,
    condition,
    location,
    status,
  ] = await Promise.all([
    sql<
      { id: number }[]
    >`SELECT id FROM brands WHERE lower(name) = lower(${brandName}) AND is_active = 1`,
    sql<
      { id: number }[]
    >`SELECT id FROM vehicle_categories WHERE slug = ${categorySlug} AND is_primary_type = 1 AND is_active = 1`,
    resolveLookup("vehicle_fuel_types", fuelName),
    resolveLookup("vehicle_transmissions", transmissionName),
    resolveLookup("vehicle_drivetrains", drivetrainName),
    resolveLookup("vehicle_conditions", conditionName),
    locationName
      ? sql<
          { id: number }[]
        >`SELECT id FROM vehicle_locations WHERE lower(district) = lower(${locationName})`
      : Promise.resolve([] as { id: number }[]),
    sql<
      { id: number }[]
    >`SELECT id FROM vehicle_availability_statuses WHERE slug = ${availability} AND is_active = 1`,
  ])

  const brandId = brand[0]?.id
  const categoryId = category[0]?.id
  const statusId = status[0]?.id
  const fuelId = fuel[0]?.id ?? null
  const transmissionId = transmission[0]?.id ?? null
  const drivetrainId = drivetrain[0]?.id ?? null
  const conditionId = condition[0]?.id ?? null
  const locationId = location[0]?.id ?? null

  if (
    brandId === undefined ||
    categoryId === undefined ||
    statusId === undefined ||
    (fuelName && fuelId === null) ||
    (transmissionName && transmissionId === null) ||
    (drivetrainName && drivetrainId === null) ||
    (conditionName && conditionId === null) ||
    (locationName && locationId === null)
  ) {
    return NextResponse.json(
      {
        error:
          "Choose a make, body type, fuel, transmission, drivetrain, condition and location from the catalog.",
      },
      { status: 400 }
    )
  }

  const preparedPhotos = await Promise.all(
    photos.map(async (photo) => ({
      photo,
      bytes: Buffer.from(await photo.arrayBuffer()),
    }))
  )
  if (
    preparedPhotos.some(
      ({ photo, bytes }) => !isValidListingImage(photo.type, bytes)
    )
  ) {
    return NextResponse.json(
      { error: "One of the selected files is not a valid image." },
      { status: 400 }
    )
  }

  if (
    published === 1 &&
    sourceSubmissionId &&
    actorRole !== "super_admin" &&
    actorRole !== "admin"
  ) {
    return NextResponse.json(
      { error: "Only an administrator can approve a seller-submitted vehicle for publication." },
      { status: 403 }
    )
  }

  const listingDirectory = getListingUploadsPath()
  const writtenFiles: string[] = []
  let uploadedImageUrls: string[]
  try {
    const uploadEntries = [
      ...preparedPhotos.map(({ photo, bytes }) => ({ type: photo.type, bytes })),
      ...validSourcePhotos.map(({ type, bytes }) => ({ type, bytes })),
    ]
    uploadedImageUrls = await Promise.all(
      uploadEntries.map(async ({ type, bytes }) => {
        const extension = listingPhotoExtensions.get(type)
        if (!extension) throw new Error("Unsupported vehicle image type.")
        const filename = `${randomUUID()}.${extension}`
        const filePath = path.join(
          /*turbopackIgnore: true*/ listingDirectory,
          filename,
        )
        await writeFile(filePath, bytes, { flag: "wx", mode: 0o600 })
        writtenFiles.push(filePath)
        return `/api/listing-images/${filename}`
      })
    )
  } catch (error) {
    await Promise.all(
      writtenFiles.map((filePath) => unlink(filePath).catch(() => undefined))
    )
    throw error
  }
  const imageUrls = [...suppliedImageUrls, ...uploadedImageUrls]

  const slugBase = `${brandName}-${model}-${year}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  const trim = text(input.trim, current?.trim ?? "") || null
  let vehicleId = id

  let saved: { saved: true } | { error: string; status: number }
  try {
    saved = await sql.begin(async (transaction) => {
      let source:
        | {
            status: string
            photo_use_consent: boolean
            verification_checklist: Record<string, boolean>
          }
        | undefined
      if (sourceSubmissionId) {
        const [row] = await transaction<NonNullable<typeof source>[]>`
          SELECT status, photo_use_consent, verification_checklist
          FROM vehicle_submissions WHERE id = ${sourceSubmissionId} FOR UPDATE
        `
        source = row
        if (!source) return { error: "Source vehicle submission was not found.", status: 404 }
        if (
          !current?.source_submission_id &&
          !["seller_accepted", "listing_in_progress"].includes(source.status)
        ) {
          return {
            error: "The seller must accept the offer before a listing can be created.",
            status: 409,
          }
        }
        const [linkedVehicle] = await transaction<{ id: number }[]>`
          SELECT id FROM vehicles
          WHERE source_submission_id = ${sourceSubmissionId}
            AND id <> ${id ?? -1}
          LIMIT 1
        `
        if (linkedVehicle) {
          return { error: "This seller submission already has a linked listing.", status: 409 }
        }
        if (published === 1) {
          if (actorRole !== "super_admin" && actorRole !== "admin") {
            return {
              error: "Only an administrator can approve a seller-submitted vehicle for publication.",
              status: 403,
            }
          }
          if (source.status !== "listing_in_progress" && source.status !== "listed") {
            return {
              error: "Save the accepted vehicle as a draft before publishing it.",
              status: 409,
            }
          }
          const checklist = source.verification_checklist ?? {}
          if (
            !checklist.logbook ||
            !checklist.seller_authority ||
            !checklist.physical_inspection
          ) {
            return {
              error: "Verify the logbook, seller authority and physical inspection before publishing.",
              status: 409,
            }
          }
        }
      }

      if (id) {
        const updated = await transaction`
        UPDATE vehicles SET
          brand_id = ${brandId},
          primary_category_id = ${categoryId},
          availability_status_id = ${statusId},
          fuel_type_id = ${fuelId},
          transmission_id = ${transmissionId},
          drivetrain_id = ${drivetrainId},
          condition_id = ${conditionId},
          location_id = ${locationId},
          model_name = ${model},
          trim = ${trim},
          year = ${year},
          price_ugx = ${price},
          mileage_km = ${mileage},
          engine_capacity_cc = ${engineCapacityCc},
          seating_capacity = ${seatingCapacity},
          exterior_color = ${exteriorColor},
          description = ${description || null},
          source_submission_id = ${sourceSubmissionId},
          is_featured = ${featured},
          is_published = ${published},
          listed_at = CASE WHEN ${published} = 1 AND listed_at IS NULL THEN CURRENT_TIMESTAMP::text ELSE listed_at END,
          updated_at = CURRENT_TIMESTAMP::text
        WHERE id = ${id}
        RETURNING id
      `
        if (!updated.length) {
          return { error: "Vehicle not found.", status: 404 }
        }
      } else {
        const [inserted] = await transaction<{ id: number }[]>`
        INSERT INTO vehicles (
          brand_id, primary_category_id, availability_status_id, fuel_type_id, transmission_id,
          drivetrain_id, condition_id, location_id, slug, model_name, trim, year, price_ugx, mileage_km,
          engine_capacity_cc, seating_capacity, exterior_color, description, source_submission_id,
          is_featured, is_published, is_sample, listed_at
        ) VALUES (
          ${brandId}, ${categoryId}, ${statusId}, ${fuelId}, ${transmissionId},
          ${drivetrainId}, ${conditionId}, ${locationId}, ${`${slugBase}-${randomUUID().slice(0, 8)}`}, ${model},
          ${trim}, ${year}, ${price}, ${mileage}, ${engineCapacityCc}, ${seatingCapacity}, ${exteriorColor},
          ${description || null}, ${sourceSubmissionId}, ${featured}, ${published}, 0,
          CASE WHEN ${published} = 1 THEN CURRENT_TIMESTAMP::text END
        )
        RETURNING id
      `
        if (!inserted) {
          return { error: "Vehicle could not be created.", status: 500 }
        }
        vehicleId = inserted.id
      }

      const savedVehicleId = vehicleId
      if (savedVehicleId === undefined) {
        return { error: "Vehicle could not be saved.", status: 500 }
      }
      if (id)
        await transaction`DELETE FROM vehicle_images WHERE vehicle_id = ${savedVehicleId}`
      for (const [index, url] of imageUrls.entries()) {
        await transaction`
        INSERT INTO vehicle_images (vehicle_id, image_url, alt_text, sort_order, is_primary)
        VALUES (${savedVehicleId}, ${url}, ${`${brandName} ${model}`}, ${index}, ${index === 0 ? 1 : 0})
      `
      }
      if (
        sourceSubmissionId &&
        source &&
        published === 0 &&
        !current?.source_submission_id
      ) {
        const fromStatus = source.status
        if (fromStatus === "seller_accepted") {
          await transaction`
            UPDATE vehicle_submissions SET
              status = 'listing_in_progress',
              updated_at = CURRENT_TIMESTAMP::text
            WHERE id = ${sourceSubmissionId}
          `
        }
        await transaction`
          INSERT INTO vehicle_submission_events (
            submission_id, actor_email, event_type, from_status, to_status, notes, metadata
          ) VALUES (
            ${sourceSubmissionId}, ${actorEmail}, 'listing_draft_created',
            ${fromStatus}, 'listing_in_progress',
            'A private, unpublished inventory draft was created.',
            ${JSON.stringify({ vehicleId: savedVehicleId, sourceImageIds: sourcePhotoIds })}::jsonb
          )
        `
      }
      if (
        sourceSubmissionId &&
        source &&
        published === 1 &&
        source.status !== "listed"
      ) {
        await transaction`
          UPDATE vehicle_submissions SET
            status = 'listed',
            updated_at = CURRENT_TIMESTAMP::text
          WHERE id = ${sourceSubmissionId}
        `
        await transaction`
          INSERT INTO vehicle_submission_events (
            submission_id, actor_email, event_type, from_status, to_status, notes, metadata
          ) VALUES (
            ${sourceSubmissionId}, ${actorEmail}, 'listing_published',
            ${source.status}, 'listed', 'The approved vehicle listing was published.',
            ${JSON.stringify({ vehicleId: savedVehicleId })}::jsonb
          )
        `
      }
      return { saved: true }
    })
  } catch (error) {
    await Promise.all(
      writtenFiles.map((filePath) => unlink(filePath).catch(() => undefined))
    )
    throw error
  }

  if ("error" in saved) {
    await Promise.all(
      writtenFiles.map((filePath) => unlink(filePath).catch(() => undefined))
    )
    return NextResponse.json({ error: saved.error }, { status: saved.status })
  }
  return NextResponse.json({ id: vehicleId }, { status: id ? 200 : 201 })
}

export async function patchAdminListing(
  vehicleId: number,
  body: { isPublished?: unknown; isFeatured?: unknown; availability?: unknown },
  actorEmail = "",
  actorRole: "super_admin" | "admin" | "sales" | "workshop" = "sales"
) {
  let published: number | null = null
  let featured: number | null = null
  let statusId: number | null = null

  if (body.isPublished !== undefined) {
    if (typeof body.isPublished !== "boolean") {
      return NextResponse.json(
        { error: "Publication state must be true or false." },
        { status: 400 }
      )
    }
    published = body.isPublished ? 1 : 0
  }

  if (body.isFeatured !== undefined) {
    if (typeof body.isFeatured !== "boolean") {
      return NextResponse.json(
        { error: "Featured state must be true or false." },
        { status: 400 }
      )
    }
    featured = body.isFeatured ? 1 : 0
  }

  if (body.availability !== undefined) {
    if (
      typeof body.availability !== "string" ||
      !["available", "reserved", "sold"].includes(body.availability)
    ) {
      return NextResponse.json(
        { error: "Choose an available, reserved or sold state." },
        { status: 400 }
      )
    }
    const [status] = await sql<{ id: number }[]>`
      SELECT id FROM vehicle_availability_statuses WHERE slug = ${body.availability} AND is_active = 1
    `
    if (!status)
      return NextResponse.json(
        { error: "Availability status is not configured." },
        { status: 500 }
      )
    statusId = status.id
  }

  if (published === null && featured === null && statusId === null) {
    return NextResponse.json(
      { error: "No listing changes were provided." },
      { status: 400 }
    )
  }

  const result = await sql.begin(async (transaction) => {
    const [vehicle] = await transaction<{ source_submission_id: string | null }[]>`
      SELECT source_submission_id FROM vehicles WHERE id = ${vehicleId} FOR UPDATE
    `
    if (!vehicle) return { error: "Vehicle not found.", status: 404 }
    let source:
      | {
          status: string
          verification_checklist: Record<string, boolean>
        }
      | undefined
    if (published === 1 && vehicle.source_submission_id) {
      if (actorRole !== "super_admin" && actorRole !== "admin") {
        return {
          error: "Only an administrator can approve a seller-submitted vehicle for publication.",
          status: 403,
        }
      }
      const [submission] = await transaction<NonNullable<typeof source>[]>`
        SELECT status, verification_checklist
        FROM vehicle_submissions
        WHERE id = ${vehicle.source_submission_id}
        FOR UPDATE
      `
      source = submission
      if (!source || (source.status !== "listing_in_progress" && source.status !== "listed")) {
        return {
          error: "The seller must accept the offer and the listing must be prepared before publication.",
          status: 409,
        }
      }
      const checklist = source.verification_checklist ?? {}
      if (!checklist.logbook || !checklist.seller_authority || !checklist.physical_inspection) {
        return {
          error: "Verify the logbook, seller authority and physical inspection before publishing.",
          status: 409,
        }
      }
    }

    await transaction`
      UPDATE vehicles SET
        is_published = COALESCE(${published}, is_published),
        is_featured = COALESCE(${featured}, is_featured),
        availability_status_id = COALESCE(${statusId}, availability_status_id),
        listed_at = CASE WHEN ${published} = 1 AND listed_at IS NULL THEN CURRENT_TIMESTAMP::text ELSE listed_at END,
        updated_at = CURRENT_TIMESTAMP::text
      WHERE id = ${vehicleId}
    `
    if (published === 1 && vehicle.source_submission_id && source && source.status !== "listed") {
      await transaction`
        UPDATE vehicle_submissions SET status = 'listed', updated_at = CURRENT_TIMESTAMP::text
        WHERE id = ${vehicle.source_submission_id}
      `
      await transaction`
        INSERT INTO vehicle_submission_events (
          submission_id, actor_email, event_type, from_status, to_status, notes, metadata
        ) VALUES (
          ${vehicle.source_submission_id}, ${actorEmail}, 'listing_published',
          ${source.status}, 'listed', 'The approved vehicle listing was published.',
          ${JSON.stringify({ vehicleId })}::jsonb
        )
      `
    }
    return { updated: true }
  })
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }
  return NextResponse.json(result)
}

export async function deleteAdminListing(vehicleId: number) {
  const [linkedSubmission] = await sql<{ source_submission_id: string | null }[]>`
    SELECT source_submission_id FROM vehicles WHERE id = ${vehicleId}
  `
  if (!linkedSubmission) {
    return NextResponse.json({ error: "Vehicle not found." }, { status: 404 })
  }
  if (linkedSubmission.source_submission_id) {
    return NextResponse.json(
      {
        error:
          "This listing is linked to a seller appraisal. Unpublish it or mark it sold to preserve its review history.",
      },
      { status: 409 }
    )
  }
  const [refs] = await sql<{ viewing_count: number }[]>`
    SELECT COUNT(*)::int AS viewing_count
    FROM vehicle_viewing_requests
    WHERE vehicle_id = ${vehicleId}
  `
  if ((refs?.viewing_count ?? 0) > 0) {
    return NextResponse.json(
      {
        error:
          "This vehicle has viewing requests attached. Unpublish or mark it sold instead of deleting.",
      },
      { status: 409 }
    )
  }

  const deleted = await sql`
    DELETE FROM vehicles WHERE id = ${vehicleId} RETURNING id
  `
  if (!deleted.length)
    return NextResponse.json({ error: "Vehicle not found." }, { status: 404 })
  return NextResponse.json({ deleted: true })
}

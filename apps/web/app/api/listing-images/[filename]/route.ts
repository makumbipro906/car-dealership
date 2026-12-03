import { readFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { requireDealershipRoles } from "@/lib/authz"
import { listingUploadsPath } from "@/lib/database"
import sql from "@/lib/postgres"

export const runtime = "nodejs"

const filenamePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp)$/
const contentTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params
  if (!filenamePattern.test(filename)) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 })
  }

  const imageUrl = `/api/listing-images/${filename}`
  const [image] = await sql<{ is_public: boolean }[]>`
    SELECT vehicle.is_published = 1 AND availability.is_available = 1 AS is_public
    FROM vehicle_images AS image
    JOIN vehicles AS vehicle ON vehicle.id = image.vehicle_id
    JOIN vehicle_availability_statuses AS availability
      ON availability.id = vehicle.availability_status_id
    WHERE image.image_url = ${imageUrl}
    LIMIT 1
  `
  if (!image) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 })
  }
  if (!image.is_public) {
    const access = await requireDealershipRoles("super_admin", "admin", "sales")
    if ("response" in access) return access.response
  }

  const extension = filename.slice(
    filename.lastIndexOf(".") + 1
  ) as keyof typeof contentTypes
  try {
    const bytes = await readFile(
      path.join(/*turbopackIgnore: true*/ listingUploadsPath, filename),
    )
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": contentTypes[extension],
        "Cache-Control": image.is_public
          ? "public, max-age=3600"
          : "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return NextResponse.json({ error: "Photo not found." }, { status: 404 })
    }
    throw error
  }
}

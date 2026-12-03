import { readFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { getAuthenticatedUser, isDealershipStaff } from "@/lib/authz"
import { privateUploadsPath } from "@/lib/database"
import sql from "@/lib/postgres"

export const runtime = "nodejs"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 })
  const { id, imageId } = await params
  const [image] = await sql<{ storage_key: string; content_type: string; owner_id: string }[]>`
    SELECT image.storage_key, image.content_type, submission.owner_id
    FROM vehicle_submission_images AS image
    JOIN vehicle_submissions AS submission ON submission.id = image.submission_id
    WHERE image.id = ${Number(imageId)} AND submission.id = ${id}
  `
  if (!image) return NextResponse.json({ error: "Photo not found." }, { status: 404 })
  if (image.owner_id !== user.id && !(await isDealershipStaff(user))) {
    return NextResponse.json({ error: "You cannot access this photo." }, { status: 403 })
  }

  const filePath = path.resolve(privateUploadsPath, image.storage_key)
  if (!filePath.startsWith(`${path.resolve(privateUploadsPath)}${path.sep}`)) {
    return NextResponse.json({ error: "Photo path is invalid." }, { status: 400 })
  }
  const bytes = await readFile(filePath)
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": image.content_type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}

import { NextResponse } from "next/server"
import {
  listAdminInventory,
  saveAdminListing,
  type ListingInput,
} from "@/lib/admin-inventory"
import { requireDealershipRoles } from "@/lib/authz"

export async function GET() {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  const inventory = await listAdminInventory()
  return NextResponse.json({ inventory })
}

export async function POST(request: Request) {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  const { input, photos, error } = await readListingForm(request)
  if (error) return error
  return saveAdminListing(input, undefined, photos, access.access.email, access.access.role)
}

export async function PUT(request: Request) {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  const { input, photos, error } = await readListingForm(request)
  if (error) return error
  const id = Number(input.id)
  if (!Number.isSafeInteger(id))
    return NextResponse.json(
      { error: "Vehicle ID is invalid." },
      { status: 400 }
    )
  return saveAdminListing(input, id, photos, access.access.email, access.access.role)
}

async function readListingForm(request: Request): Promise<{
  input: ListingInput
  photos: File[]
  error?: NextResponse
}> {
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    return {
      input: (await request.json()) as ListingInput,
      photos: [],
    }
  }

  const form = await request.formData()
  const rawInput = form.get("listing")
  if (typeof rawInput !== "string") {
    return {
      input: {},
      photos: [],
      error: NextResponse.json(
        { error: "Vehicle listing data is missing." },
        { status: 400 }
      ),
    }
  }

  let input: ListingInput
  try {
    const parsed: unknown = JSON.parse(rawInput)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Listing data must be an object.")
    }
    input = parsed as ListingInput
  } catch {
    return {
      input: {},
      photos: [],
      error: NextResponse.json(
        { error: "Vehicle listing data is invalid." },
        { status: 400 }
      ),
    }
  }

  const photos: File[] = []
  for (const value of form.getAll("photos")) {
    if (!(value instanceof File)) {
      return {
        input: {},
        photos: [],
        error: NextResponse.json(
          { error: "The selected vehicle photos are invalid." },
          { status: 400 }
        ),
      }
    }
    if (value.size > 0) photos.push(value)
  }
  return { input, photos }
}

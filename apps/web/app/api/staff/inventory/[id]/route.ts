import { NextResponse } from "next/server"
import { deleteAdminListing, patchAdminListing } from "@/lib/admin-inventory"
import { requireDealershipRoles } from "@/lib/authz"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  const { id } = await params
  const vehicleId = Number(id)
  if (!Number.isSafeInteger(vehicleId))
    return NextResponse.json(
      { error: "Vehicle ID is invalid." },
      { status: 400 }
    )
  const body = (await request.json()) as {
    isPublished?: unknown
    isFeatured?: unknown
    availability?: unknown
  }
  return patchAdminListing(vehicleId, body, access.access.email, access.access.role)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  const { id } = await params
  const vehicleId = Number(id)
  if (!Number.isSafeInteger(vehicleId))
    return NextResponse.json(
      { error: "Vehicle ID is invalid." },
      { status: 400 }
    )
  return deleteAdminListing(vehicleId)
}

import { NextResponse } from "next/server"
import { listViewingRequests, updateViewingRequestStatus } from "@/lib/admin-workflows"
import { requireDealershipStaff } from "@/lib/authz"

export async function GET() {
  const access = await requireDealershipStaff()
  if ("response" in access) return access.response
  const requests = await listViewingRequests()
  return NextResponse.json({ requests })
}

export async function PATCH(request: Request) {
  const access = await requireDealershipStaff()
  if ("response" in access) return access.response
  const body = (await request.json()) as { id?: unknown; status?: unknown }
  return updateViewingRequestStatus(Number(body.id), body.status)
}

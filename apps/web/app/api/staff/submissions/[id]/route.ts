import { updateSubmission, type SubmissionUpdate } from "@/lib/admin-workflows"
import { requireDealershipRoles } from "@/lib/authz"
import { NextResponse } from "next/server"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  const { id } = await params
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Appraisal update must be valid JSON." }, { status: 400 })
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Appraisal update is invalid." }, { status: 400 })
  }
  return updateSubmission(id, body as SubmissionUpdate, access.access.email)
}

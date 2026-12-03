import { NextResponse } from "next/server"
import { listSubmissions } from "@/lib/admin-workflows"
import { requireDealershipRoles } from "@/lib/authz"

export async function GET() {
  const access = await requireDealershipRoles("super_admin", "admin", "sales")
  if ("response" in access) return access.response
  try {
    const submissions = await listSubmissions()
    return NextResponse.json({ submissions })
  } catch (error) {
    console.error("Failed to load admin submissions.", error)
    return NextResponse.json(
      { error: "Submissions could not be loaded. Please try again." },
      { status: 500 }
    )
  }
}

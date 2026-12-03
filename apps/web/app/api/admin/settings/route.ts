import { NextResponse } from "next/server"
import { requireDealershipAdmin } from "@/lib/authz"
import {
  getDealershipSettings,
  updateDealershipSettings,
} from "@/lib/dealership-settings"

export async function GET() {
  const auth = await requireDealershipAdmin()
  if ("response" in auth) return auth.response

  const result = await getDealershipSettings()
  return NextResponse.json(result)
}

export async function PATCH(request: Request) {
  const auth = await requireDealershipAdmin()
  if ("response" in auth) return auth.response

  const body = (await request.json()) as unknown
  const result = await updateDealershipSettings(body, auth.access.email)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 503 })
  }

  return NextResponse.json({ settings: result.settings, updated: true })
}

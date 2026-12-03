import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/authz"
import { respondToSubmissionOffer } from "@/lib/admin-workflows"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser()
  if (!user) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 })
  }
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Offer response must be valid JSON." }, { status: 400 })
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Offer response is invalid." }, { status: 400 })
  }
  const { id } = await params
  const accepted = (body as { accepted?: unknown }).accepted
  return respondToSubmissionOffer(id, user.id, user.email ?? "", accepted)
}

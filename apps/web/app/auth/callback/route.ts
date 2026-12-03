import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"
import { getSafeInternalPath } from "@/lib/supabase/redirect"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const environment = getSupabaseEnvironment()
  const code = request.nextUrl.searchParams.get("code")
  const requestedPath = request.nextUrl.searchParams.get("next")
  const nextPath = getSafeInternalPath(requestedPath || undefined)

  if (!environment || !code) {
    return NextResponse.redirect(new URL("/profile?auth_error=callback", request.url))
  }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(new URL("/profile?auth_error=callback", request.url))
  }

  return NextResponse.redirect(new URL(nextPath, request.url))
}

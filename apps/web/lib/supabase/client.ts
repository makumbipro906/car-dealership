"use client"

import { createBrowserClient } from "@supabase/ssr"
import { getSupabaseEnvironment } from "./environment"

export function createSupabaseBrowserClient() {
  const environment = getSupabaseEnvironment()
  if (!environment) throw new Error("Supabase Auth is not configured.")

  return createBrowserClient(environment.url, environment.publishableKey)
}

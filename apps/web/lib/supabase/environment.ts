export function getSupabaseEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url && !publishableKey) return null
  if (!url || !publishableKey) {
    throw new Error("Both Supabase URL and publishable key must be configured.")
  }

  return { url, publishableKey }
}

import "server-only"

import type { User } from "@supabase/supabase-js"
import sql from "@/lib/postgres"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type StaffRole = "super_admin" | "admin" | "sales" | "workshop"

export type StaffAccess = {
  role: StaffRole
  source: "env" | "database"
  email: string
  fullName: string | null
}

const VALID_ROLES = new Set<StaffRole>([
  "super_admin",
  "admin",
  "sales",
  "workshop",
])

function parseEmailList(raw: string | undefined) {
  return (raw ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function getEnvStaffEmails() {
  return {
    adminEmails: parseEmailList(process.env.DEALERSHIP_ADMIN_EMAILS),
    staffEmails: parseEmailList(process.env.DEALERSHIP_STAFF_EMAILS),
  }
}

export function normalizeStaffRole(
  value: unknown,
  fallback: StaffRole = "sales"
): StaffRole {
  return typeof value === "string" && VALID_ROLES.has(value as StaffRole)
    ? (value as StaffRole)
    : fallback
}

export function isAdminRole(role: StaffRole) {
  return role === "super_admin" || role === "admin"
}

export async function isStaffTableAvailable() {
  try {
    const [row] = await sql<{ exists: boolean }[]>`
      SELECT to_regclass('public.staff_accounts') IS NOT NULL AS exists
    `
    return Boolean(row?.exists)
  } catch {
    return false
  }
}

export async function getAuthenticatedUser(): Promise<User | null> {
  if (!getSupabaseEnvironment()) return null
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.getUser()
  if (error && error.name !== "AuthSessionMissingError") throw error
  return data.user
}

export async function getDealershipStaffAccess(
  user: User
): Promise<StaffAccess | null> {
  if (!user.email || !user.email_confirmed_at) return null

  const normalizedEmail = user.email.trim().toLowerCase()
  const { adminEmails, staffEmails } = getEnvStaffEmails()
  const inAdminEnv = adminEmails.includes(normalizedEmail)
  const inStaffEnv = staffEmails.includes(normalizedEmail)
  const displayName =
    typeof user.user_metadata?.full_name === "string" &&
    user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : null

  if (inAdminEnv) {
    return {
      role: "super_admin",
      source: "env",
      email: normalizedEmail,
      fullName: displayName,
    }
  }
  try {
    const [record] = await sql<
      {
        id: number
        role: string
        is_active: number
        full_name: string | null
        user_id: string | null
      }[]
    >`
      SELECT id, role, is_active, full_name, user_id
      FROM staff_accounts
      WHERE lower(email) = ${normalizedEmail}
      LIMIT 1
    `
    if (record) {
      if (record.is_active !== 1) return null

      if (!record.user_id || (!record.full_name && displayName)) {
        await sql`
          UPDATE staff_accounts
          SET user_id = COALESCE(user_id, ${user.id}),
              full_name = COALESCE(full_name, ${displayName}),
              updated_at = CURRENT_TIMESTAMP::text
          WHERE id = ${record.id}
        `.catch(() => undefined)
      }

      return {
        role: normalizeStaffRole(record.role),
        source: "database",
        email: normalizedEmail,
        fullName: record.full_name || displayName,
      }
    }
  } catch (error) {
    const code = (error as { code?: string } | null)?.code
    if (code !== "42P01") throw error
  }

  if (inStaffEnv) {
    return {
      role: "sales",
      source: "env",
      email: normalizedEmail,
      fullName: displayName,
    }
  }

  return null
}

export async function isDealershipStaff(user: User) {
  return Boolean(await getDealershipStaffAccess(user))
}

export async function requireDealershipStaff() {
  const user = await getAuthenticatedUser()
  if (!user)
    return {
      response: Response.json(
        { error: "Sign in is required." },
        { status: 401 }
      ),
    }
  const access = await getDealershipStaffAccess(user)
  if (!access) {
    return {
      response: Response.json(
        { error: "Admin or staff access is required." },
        { status: 403 }
      ),
    }
  }
  return { user, access }
}

export async function requireDealershipAdmin() {
  const result = await requireDealershipStaff()
  if ("response" in result) return result
  if (!isAdminRole(result.access.role)) {
    return {
      response: Response.json(
        { error: "Administrator role is required." },
        { status: 403 }
      ),
    }
  }
  return result
}

export async function requireDealershipRoles(...roles: StaffRole[]) {
  const result = await requireDealershipStaff()
  if ("response" in result) return result
  if (!roles.includes(result.access.role)) {
    return {
      response: Response.json(
        { error: "Your dealership role cannot access this resource." },
        { status: 403 }
      ),
    }
  }
  return result
}

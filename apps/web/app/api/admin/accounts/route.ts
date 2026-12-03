import { NextResponse } from "next/server"
import {
  getEnvStaffEmails,
  isAdminRole,
  isStaffTableAvailable,
  normalizeStaffRole,
  requireDealershipAdmin,
  type StaffRole,
} from "@/lib/authz"
import sql from "@/lib/postgres"

const ASSIGNABLE_ROLES = new Set<StaffRole>(["admin", "sales", "workshop"])
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function GET() {
  const auth = await requireDealershipAdmin()
  if ("response" in auth) return auth.response

  const tableAvailable = await isStaffTableAvailable()
  const { adminEmails, staffEmails } = getEnvStaffEmails()

  const envAccounts = [
    ...adminEmails.map((email) => ({
      email,
      role: "super_admin" as const,
      source: "DEALERSHIP_ADMIN_EMAILS",
    })),
    ...staffEmails
      .filter((email) => !adminEmails.includes(email))
      .map((email) => ({
        email,
        role: "sales" as StaffRole,
        source: "DEALERSHIP_STAFF_EMAILS",
      })),
  ]

  const accounts = tableAvailable
    ? await sql<
        {
          id: number
          email: string
          user_id: string | null
          full_name: string | null
          role: string
          is_active: number
          created_by: string | null
          created_at: string
          updated_at: string
        }[]
      >`
        SELECT id, email, user_id, full_name, role, is_active, created_by, created_at, updated_at
        FROM staff_accounts
        ORDER BY is_active DESC, id DESC
      `
    : []

  return NextResponse.json({
    currentAccess: auth.access,
    canManageTeam: isAdminRole(auth.access.role),
    tableAvailable,
    envAccounts,
    accounts,
  })
}

export async function POST(request: Request) {
  const auth = await requireDealershipAdmin()
  if ("response" in auth) return auth.response

  if (!(await isStaffTableAvailable())) {
    return NextResponse.json(
      {
        error:
          "Database table staff_accounts is not deployed yet. Run npm run db:migrate:deploy first.",
      },
      { status: 503 }
    )
  }

  const body = (await request.json()) as {
    email?: unknown
    fullName?: unknown
    role?: unknown
  }
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : ""
  const role = normalizeStaffRole(body.role, "sales")

  if (!email || email.length > 200 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    )
  }
  if (fullName.length > 120) {
    return NextResponse.json(
      { error: "Full name must be 120 characters or fewer." },
      { status: 400 }
    )
  }
  if (!ASSIGNABLE_ROLES.has(role)) {
    return NextResponse.json(
      { error: "Choose an admin, sales, or workshop role." },
      { status: 400 }
    )
  }

  const [existing] = await sql<{ id: number }[]>`
    SELECT id FROM staff_accounts WHERE lower(email) = ${email} LIMIT 1
  `

  if (existing) {
    const [updated] = await sql`
      UPDATE staff_accounts
      SET full_name = COALESCE(${fullName || null}, full_name),
          role = ${role},
          is_active = 1,
          updated_at = CURRENT_TIMESTAMP::text
      WHERE id = ${existing.id}
      RETURNING id, email, full_name, role, is_active
    `
    return NextResponse.json(
      { account: updated, updated: true },
      { status: 200 }
    )
  }

  const [created] = await sql`
    INSERT INTO staff_accounts (email, full_name, role, is_active, created_by)
    VALUES (${email}, ${fullName || null}, ${role}, 1, ${auth.access.email})
    RETURNING id, email, full_name, role, is_active
  `
  return NextResponse.json({ account: created }, { status: 201 })
}

export async function PATCH(request: Request) {
  const auth = await requireDealershipAdmin()
  if ("response" in auth) return auth.response

  if (!(await isStaffTableAvailable())) {
    return NextResponse.json(
      { error: "Database table staff_accounts is not deployed yet." },
      { status: 503 }
    )
  }

  const body = (await request.json()) as {
    id?: unknown
    role?: unknown
    isActive?: unknown
    fullName?: unknown
  }
  const id = Number(body.id)
  if (!Number.isSafeInteger(id)) {
    return NextResponse.json({ error: "Invalid account ID." }, { status: 400 })
  }

  const [target] = await sql<{ id: number; email: string }[]>`
    SELECT id, email FROM staff_accounts WHERE id = ${id} LIMIT 1
  `
  if (!target)
    return NextResponse.json(
      { error: "Team account not found." },
      { status: 404 }
    )

  const nextActive =
    body.isActive === undefined
      ? null
      : body.isActive === true
        ? 1
        : body.isActive === false
          ? 0
          : -1
  if (nextActive === -1) {
    return NextResponse.json(
      { error: "Active state must be true or false." },
      { status: 400 }
    )
  }

  if (
    nextActive === 0 &&
    target.email.toLowerCase() === auth.access.email &&
    auth.access.source === "database"
  ) {
    return NextResponse.json(
      { error: "You cannot suspend your own active admin account." },
      { status: 400 }
    )
  }

  let nextRole: string | null = null
  if (body.role !== undefined) {
    const candidate = normalizeStaffRole(body.role, "sales")
    if (!ASSIGNABLE_ROLES.has(candidate)) {
      return NextResponse.json(
        { error: "Choose an admin, sales, or workshop role." },
        { status: 400 }
      )
    }
    nextRole = candidate
  }

  const nextName =
    body.fullName === undefined
      ? undefined
      : typeof body.fullName === "string"
        ? body.fullName.trim().slice(0, 120) || null
        : null

  await sql`
    UPDATE staff_accounts
    SET role = COALESCE(${nextRole}, role),
        is_active = COALESCE(${nextActive}, is_active),
        full_name = ${nextName === undefined ? sql`full_name` : nextName},
        updated_at = CURRENT_TIMESTAMP::text
    WHERE id = ${id}
  `

  return NextResponse.json({ updated: true })
}

export async function DELETE(request: Request) {
  const auth = await requireDealershipAdmin()
  if ("response" in auth) return auth.response

  if (!(await isStaffTableAvailable())) {
    return NextResponse.json(
      { error: "Database table staff_accounts is not deployed yet." },
      { status: 503 }
    )
  }

  const body = (await request.json()) as { id?: unknown }
  const id = Number(body.id)
  if (!Number.isSafeInteger(id)) {
    return NextResponse.json({ error: "Invalid account ID." }, { status: 400 })
  }

  const [target] = await sql<{ id: number; email: string }[]>`
    SELECT id, email FROM staff_accounts WHERE id = ${id} LIMIT 1
  `
  if (!target)
    return NextResponse.json(
      { error: "Team account not found." },
      { status: 404 }
    )

  if (
    target.email.toLowerCase() === auth.access.email &&
    auth.access.source === "database"
  ) {
    return NextResponse.json(
      { error: "You cannot remove your own active admin account." },
      { status: 400 }
    )
  }

  await sql`DELETE FROM staff_accounts WHERE id = ${id}`
  return NextResponse.json({ deleted: true })
}

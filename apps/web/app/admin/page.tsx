import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { AdminWorkspace } from "@/components/admin/admin-workspace"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { getAuthenticatedUser, getDealershipStaffAccess } from "@/lib/authz"
import { dealership } from "@/lib/dealership"
import sql from "@/lib/postgres"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"
import { roleModules, type AdminTab } from "@/components/admin/admin-types"

export const metadata: Metadata = {
  title: "Admin workspace",
  robots: { index: false, follow: false },
}

const ADMIN_TABS = new Set<AdminTab>([
  "overview",
  "inventory",
  "submissions",
  "viewings",
  "enquiries",
  "team",
  "settings",
])

async function getAdminCatalog() {
  const [
    brands,
    categories,
    fuels,
    transmissions,
    drivetrains,
    conditions,
    locations,
  ] = await Promise.all([
    sql<
      { name: string }[]
    >`SELECT name FROM brands WHERE is_active = 1 ORDER BY name`,
    sql<{ name: string; slug: string }[]>`
        SELECT name, slug FROM vehicle_categories
        WHERE is_primary_type = 1 AND is_active = 1
        ORDER BY sort_order
      `,
    sql<
      { name: string }[]
    >`SELECT name FROM vehicle_fuel_types WHERE is_active = 1 ORDER BY sort_order`,
    sql<
      { name: string }[]
    >`SELECT name FROM vehicle_transmissions WHERE is_active = 1 ORDER BY sort_order`,
    sql<
      { name: string }[]
    >`SELECT name FROM vehicle_drivetrains WHERE is_active = 1 ORDER BY sort_order`,
    sql<
      { name: string }[]
    >`SELECT name FROM vehicle_conditions WHERE is_active = 1 ORDER BY sort_order`,
    sql<
      { district: string }[]
    >`SELECT district FROM vehicle_locations ORDER BY district`,
  ])

  return {
    brands: brands.map(({ name }) => name),
    categories,
    fuels: fuels.map(({ name }) => name),
    transmissions: transmissions.map(({ name }) => name),
    drivetrains: drivetrains.map(({ name }) => name),
    conditions: conditions.map(({ name }) => name),
    locations: locations.map(({ district }) => district),
  }
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>
}) {
  const environment = getSupabaseEnvironment()
  const user = environment ? await getAuthenticatedUser() : null
  const access = user ? await getDealershipStaffAccess(user) : null
  const { tab: rawTab } = await searchParams
  const requestedTab = Array.isArray(rawTab) ? rawTab[0] : rawTab
  const allowedTabs = access ? roleModules(access.role) : []
  const initialTab: AdminTab | undefined =
    ADMIN_TABS.has(requestedTab as AdminTab) &&
    allowedTabs.includes(requestedTab as AdminTab)
      ? (requestedTab as AdminTab)
      : undefined

  if (environment && user && access) {
    const catalog = await getAdminCatalog()
    return (
      <AdminWorkspace
        catalog={catalog}
        access={access}
        initialTab={initialTab}
      />
    )
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="relative overflow-hidden bg-[#171219] px-5 py-16 text-white lg:px-8">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-80 rounded-full bg-[#824882]/35 blur-3xl"
        />
        <div className="relative mx-auto max-w-[1180px]">
          <p className="text-xs font-bold tracking-[0.2em] text-[#dbaedb] uppercase">
            Orchid Motors · Admin workspace
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
            Dealership control centre.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
            Manage showroom inventory, private sell and trade appraisals, buyer
            viewing schedules, and authorized dealership team accounts.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1180px] flex-1 px-5 py-12 lg:px-8">
        {!environment ? (
          <div className="rounded-3xl border border-[#e5dce8] bg-white p-8">
            <h2 className="font-serif text-2xl">
              Admin sign-in needs Supabase setup
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#716977]">
              Configure Supabase Auth and add at least one verified
              administrator email to{" "}
              <code className="rounded bg-[#f6f3f7] px-1.5 py-0.5">
                DEALERSHIP_ADMIN_EMAILS
              </code>{" "}
              in{" "}
              <code className="rounded bg-[#f6f3f7] px-1.5 py-0.5">
                apps/web/.env.local
              </code>
              . Emails in{" "}
              <code className="rounded bg-[#f6f3f7] px-1.5 py-0.5">
                DEALERSHIP_STAFF_EMAILS
              </code>{" "}
              receive Sales Desk access only.
            </p>
            <p className="mt-4 rounded-xl bg-[#fbf9fc] p-4 text-sm leading-6 text-[#625b67]">
              The management mailbox is{" "}
              <a
                className="font-bold text-[#171219] underline decoration-[#c98bc9] underline-offset-4"
                href={`mailto:${dealership.adminEmail}`}
              >
                {dealership.adminEmail}
              </a>
              . This is separate from the public customer inboxes (
              <a
                className="underline underline-offset-2"
                href={`mailto:${dealership.email}`}
              >
                {dealership.email}
              </a>
              , sales and service) — the admin account oversees the shop and is
              not a customer account.
            </p>
          </div>
        ) : !user ? (
          <div className="rounded-3xl border border-[#e5dce8] bg-white p-8 shadow-sm">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#f4eaf4] text-[#824882]">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-serif text-3xl text-[#171219]">
              Sign in as an administrator
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#716977]">
              Access to the Orchid Motors Admin Workspace requires a verified
              Supabase account listed in the server allowlist or registered in
              the dealership team table.
            </p>
            <Link
              href="/admin/login"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#824882] px-6 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
            >
              Sign in to continue
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-[#e5dce8] bg-white p-8 shadow-sm">
            <h2 className="font-serif text-3xl text-[#171219]">
              Administrator access required
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#716977]">
              You are signed in as <strong>{user.email}</strong>, which is not
              currently authorized for dealership management.
              {!user.email_confirmed_at &&
                " Verify your account email address first."}{" "}
              Add this verified email to{" "}
              <code className="rounded bg-[#f6f3f7] px-1.5 py-0.5">
                DEALERSHIP_ADMIN_EMAILS
              </code>{" "}
              in{" "}
              <code className="rounded bg-[#f6f3f7] px-1.5 py-0.5">
                apps/web/.env.local
              </code>{" "}
              or ask an existing admin to invite it under{" "}
              <strong>Team &amp; Access</strong>.
            </p>
            <p className="mt-4 text-sm leading-6 text-[#716977]">
              For access, contact the dealership administrator at{" "}
              <a
                className="font-bold text-[#171219] underline decoration-[#c98bc9] underline-offset-4"
                href={`mailto:${dealership.adminEmail}`}
              >
                {dealership.adminEmail}
              </a>
              . This is an internal management mailbox, separate from customer
              sales and service.
            </p>
            <Link
              href="/admin/login"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d4cad7] px-5 text-sm font-bold text-[#171219] transition hover:border-[#824882]"
            >
              Sign in with another account
            </Link>
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  )
}

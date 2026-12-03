import {
  ArrowRight,
  BadgeCheck,
  BookmarkCheck,
  CalendarDays,
  Heart,
  Mail,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import {
  ProfileAuthForm,
  SignOutButton,
} from "@/components/profile-auth-forms"
import { ProfileActivity } from "@/components/profile-activity"
import { ProfileDetailsForm } from "@/components/profile-details-form"
import { getAuthenticatedUser, getDealershipStaffAccess } from "@/lib/authz"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"
import { getSafeInternalPath } from "@/lib/supabase/redirect"
import { getProfileActivity } from "@/lib/profile-repository"

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{
    auth_error?: string | string[]
    mode?: string | string[]
    next?: string | string[]
  }>
}) {
  const environment = getSupabaseEnvironment()
  const { auth_error: authErrorParam, mode: modeParam, next: nextParam } = await searchParams
  const authError = typeof authErrorParam === "string" ? authErrorParam : undefined
  const requestedPath = typeof nextParam === "string" ? nextParam : undefined
  const redirectTo = getSafeInternalPath(requestedPath)
  const initialMode = modeParam === "sign-up" ? "sign-up" : "sign-in"
  const user = await getAuthenticatedUser()
  const staffAccess = user ? await getDealershipStaffAccess(user) : null
  if (staffAccess) redirect("/admin?tab=overview")
  const activity = user ? await getProfileActivity(user.id) : null
  const fullName =
    typeof user?.user_metadata.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : ""
  const displayName = fullName || user?.email?.split("@")[0] || "driver"
  const firstName = displayName.split(/\s+/)[0]

  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      {user && activity ? (
        <section className="mx-auto w-full max-w-[1320px] flex-1 px-5 py-8 sm:py-12 lg:px-8">
          <header
            id="overview"
            className="relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-[#171219] px-6 py-8 text-white sm:px-10 sm:py-10"
          >
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-28 size-80 rounded-full bg-[#6f3a70]/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-36 right-1/4 size-72 rounded-full bg-[#c98bc9]/15 blur-3xl"
            />
            <div className="relative grid items-end gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#dbaedb]">
                  Your Orchid Motors garage
                </p>
                <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl">
                  Welcome back, {firstName}.
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
                  Keep your shortlist, searches and vehicle requests together.
                  Pick up right where you left off.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white/90">
                    {user.email_confirmed_at ? (
                      <BadgeCheck size={15} aria-hidden="true" />
                    ) : (
                      <ShieldCheck size={15} aria-hidden="true" />
                    )}
                    {user.email_confirmed_at
                      ? "Email verified"
                      : "Email not verified"}
                  </span>
                  {user.email && (
                    <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white/90">
                      <Mail size={14} aria-hidden="true" />
                      {user.email}
                    </span>
                  )}
                </div>
              </div>
              <Link
                href="/inventory"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#dbaedb] px-5 text-sm font-bold text-[#171219] transition hover:bg-white"
              >
                Browse inventory
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </header>

          <div className="mt-8 grid gap-8 xl:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="space-y-5">
              <div className="rounded-3xl border border-[#e8e1ea] bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#f4eaf4] font-serif text-2xl text-[#824882]">
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#171219]">
                      {displayName}
                    </p>
                    <p className="mt-1 truncate text-xs text-[#716977]">
                      {user.email ?? "Account email unavailable"}
                    </p>
                  </div>
                </div>
                <div className="mt-5 border-t border-[#eee8f0] pt-4">
                  <p className="flex items-center gap-2 text-xs font-semibold text-[#716977]">
                    <UserRound size={15} aria-hidden="true" />
                    Personal account
                  </p>
                </div>
              </div>

              <nav
                aria-label="Profile sections"
                className="rounded-3xl border border-[#e8e1ea] bg-white p-3"
              >
                <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9b929e]">
                  Your account
                </p>
                <ProfileNavLink href="#overview" icon={UserRound}>
                  Overview
                </ProfileNavLink>
                <ProfileNavLink href="#saved-cars" icon={Heart}>
                  Saved cars
                </ProfileNavLink>
                <ProfileNavLink href="#saved-searches" icon={BookmarkCheck}>
                  Saved searches
                </ProfileNavLink>
                <ProfileNavLink href="#requests" icon={CalendarDays}>
                  Your requests
                </ProfileNavLink>
                <ProfileNavLink href="#account-settings" icon={ShieldCheck}>
                  Account settings
                </ProfileNavLink>
              </nav>

              <SignOutButton />
            </aside>

            <div className="min-w-0">
              <div className="mb-6 grid gap-3 sm:grid-cols-3">
                <ProfileStat
                  icon={Heart}
                  label="Saved cars"
                  value={activity.favorites.length}
                  href="#saved-cars"
                />
                <ProfileStat
                  icon={BookmarkCheck}
                  label="Saved searches"
                  value={activity.savedSearches.length}
                  href="#saved-searches"
                />
                <ProfileStat
                  icon={CalendarDays}
                  label="Your requests"
                  value={activity.submissions.length + activity.viewings.length}
                  href="#requests"
                />
              </div>
              <section
                id="account-settings"
                className="scroll-mt-28 rounded-3xl border border-[#e8e1ea] bg-white p-5 sm:p-7"
              >
                <div className="mb-6 flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f4eaf4] text-[#824882]">
                    <UserRound size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-serif text-2xl text-[#171219]">
                      Personal details
                    </h2>
                    <p className="mt-1 text-sm leading-5 text-[#716977]">
                      Keep your account contact information current.
                    </p>
                  </div>
                </div>
                <ProfileDetailsForm
                  initialName={fullName}
                  initialEmail={user.email ?? ""}
                  emailConfirmed={Boolean(user.email_confirmed_at)}
                />
              </section>
              <ProfileActivity activity={activity} />
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto flex w-full max-w-[1180px] flex-1 items-center px-5 py-10 sm:py-14 lg:px-8">
          <div className="grid w-full overflow-hidden rounded-[2rem] border border-[#e8e1ea] bg-white shadow-[0_24px_70px_-45px_rgba(23,18,25,.45)] lg:grid-cols-[1fr_1.05fr]">
            <div className="relative order-2 overflow-hidden bg-[#171219] px-7 py-9 text-white sm:px-10 sm:py-12 lg:order-1">
              <div
                aria-hidden="true"
                className="absolute -right-20 -top-20 size-72 rounded-full bg-[#6f3a70]/40 blur-3xl"
              />
              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]">
                  Orchid Motors · Driver profile
                </p>
                <h1 className="mt-5 max-w-lg font-serif text-3xl leading-tight sm:text-5xl">
                  Your next great drive starts here.
                </h1>
                <p className="mt-5 max-w-lg text-sm leading-6 text-white/70">
                  Sign in to keep your favourite cars, searches and appointment
                  requests in one secure place.
                </p>
                <ul className="mt-8 space-y-4">
                  <Benefit icon={Heart} text="Build a shortlist of cars you love" />
                  <Benefit
                    icon={BookmarkCheck}
                    text="Save searches and return to them later"
                  />
                  <Benefit
                    icon={CalendarDays}
                    text="Track viewing and trade-in requests"
                  />
                </ul>
              </div>
            </div>
            <div className="order-1 p-6 sm:p-10 lg:order-2 lg:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">
                Member sign-in
              </p>
              <h2 className="mt-4 font-serif text-3xl text-[#171219] sm:text-4xl">
                Your account, all in one place.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#716977]">
                Continue with your email and password, or create an account to
                get started.
              </p>
              {!environment && (
                <p
                  role="status"
                  className="mt-6 rounded-2xl border border-[#e8e1ea] bg-[#f6f3f7] p-4 text-sm leading-6 text-[#625b67]"
                >
                  Account sign-in needs a Supabase project. Set{" "}
                  <code className="rounded bg-white px-1">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-white px-1">
                    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                  </code>{" "}
                  in <code className="rounded bg-white px-1">apps/web/.env.local</code>.
                </p>
              )}
              <ProfileAuthForm
                enabled={Boolean(environment)}
                redirectTo={redirectTo}
                initialMode={initialMode}
                authError={
                  authError
                    ? "We couldn't complete sign-in. Please check your details and try again."
                    : undefined
                }
              />
            </div>
          </div>
        </section>
      )}
      <SiteFooter />
    </main>
  )
}

function ProfileNavLink({
  href,
  icon: Icon,
  children,
}: {
  href: string
  icon: LucideIcon
  children: string
}) {
  return (
    <a
      href={href}
      className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#625b67] transition hover:bg-[#f6f3f7] hover:text-[#171219]"
    >
      <Icon size={16} aria-hidden="true" className="text-[#824882]" />
      {children}
    </a>
  )
}

function Benefit({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <li className="flex items-center gap-3 text-sm font-medium text-white/85">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-[#e2bce2]">
        <Icon size={17} aria-hidden="true" />
      </span>
      {text}
    </li>
  )
}

function ProfileStat({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon
  label: string
  value: number
  href: string
}) {
  return (
    <a
      href={href}
      className="group rounded-2xl border border-[#e8e1ea] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#c98bc9] hover:shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
          <Icon size={17} aria-hidden="true" />
        </span>
        <span className="font-serif text-2xl text-[#171219]">{value}</span>
      </div>
      <p className="mt-3 text-xs font-bold text-[#625b67]">{label}</p>
    </a>
  )
}

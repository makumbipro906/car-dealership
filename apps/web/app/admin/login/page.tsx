import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ProfileAuthForm, SignOutButton } from "@/components/profile-auth-forms"
import { getAuthenticatedUser, getDealershipStaffAccess } from "@/lib/authz"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"

export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ auth_error?: string | string[] }>
}) {
  const environment = getSupabaseEnvironment()
  const user = environment ? await getAuthenticatedUser() : null
  const access = user ? await getDealershipStaffAccess(user) : null

  if (access) redirect("/admin?tab=overview")

  const { auth_error: authErrorParam } = await searchParams
  const authError =
    typeof authErrorParam === "string" ? authErrorParam : undefined

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f3f7] px-5 py-12 text-[#171219]">
      <section className="w-full max-w-xl rounded-[2rem] border border-[#e5dce8] bg-white p-7 shadow-sm sm:p-10">
        <Link href="/admin" className="inline-flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full border border-[#c98bc9]/70 bg-[#271d2c] font-serif text-lg font-bold text-[#dbaedb]">
            O
          </span>
          <span className="leading-none">
            <strong className="block font-serif text-lg tracking-[0.1em]">
              ORCHID
            </strong>
            <small className="mt-1 block text-[9px] tracking-[0.26em] text-[#824882]">
              ADMIN WORKSPACE
            </small>
          </span>
        </Link>

        <h1 className="mt-8 font-serif text-3xl sm:text-4xl">
          Sign in to the Admin Workspace
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#716977]">
          This sign-in is for authorized dealership administrators and staff.
          Customer accounts use the separate member sign-in.
        </p>

        {!environment ? (
          <p
            role="status"
            className="mt-7 rounded-2xl bg-[#f6f3f7] p-4 text-sm leading-6 text-[#625b67]"
          >
            Admin sign-in is unavailable until Supabase is configured. Set{" "}
            <code className="rounded bg-white px-1">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-white px-1">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>{" "}
            in{" "}
            <code className="rounded bg-white px-1">apps/web/.env.local</code>.
          </p>
        ) : user ? (
          <div className="mt-7 rounded-2xl border border-[#e5dce8] bg-[#fbf9fc] p-5">
            <p className="text-sm leading-6 text-[#625b67]">
              <strong>{user.email}</strong> is signed in, but this account
              doesn’t have dealership staff access. Sign out to use another
              staff account, or continue to the customer account.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <SignOutButton redirectTo="/admin/login" />
              <Link
                href="/profile"
                className="text-sm font-bold text-[#6f3a70] underline underline-offset-4"
              >
                Customer sign-in
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ProfileAuthForm
              allowSignUp={false}
              enabled
              redirectTo="/admin?tab=overview"
              authError={
                authError
                  ? "We couldn't complete sign-in. Please check your details and try again."
                  : undefined
              }
            />
            <p className="mt-6 text-center text-sm text-[#716977]">
              Shopping for a vehicle?{" "}
              <Link
                href="/profile"
                className="font-bold text-[#6f3a70] underline underline-offset-4"
              >
                Go to customer sign-in
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  )
}

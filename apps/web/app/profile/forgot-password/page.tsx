import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { PasswordResetRequestForm } from "@/components/profile-auth-forms"
import { getSupabaseEnvironment } from "@/lib/supabase/environment"

export default function ForgotPasswordPage() {
  const environment = getSupabaseEnvironment()

  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="flex flex-1 items-center px-5 py-14">
        <div className="mx-auto w-full max-w-xl rounded-2xl border border-[#e2d9e5] bg-white p-7 shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">Account recovery</p>
          <h1 className="mt-4 font-serif text-4xl">Reset your password.</h1>
          <p className="mt-3 text-sm leading-6 text-[#716977]">
            Enter your account email and we’ll send a secure password reset link.
          </p>
          {environment ? (
            <PasswordResetRequestForm />
          ) : (
            <p role="status" className="mt-7 rounded-xl bg-[#f6f3f7] p-4 text-sm leading-6 text-[#625b67]">
              Password recovery is unavailable until Supabase is configured. See the project README for setup steps.
            </p>
          )}
          <Link href="/profile" className="mt-6 inline-block text-sm font-semibold text-[#6f3a70] underline underline-offset-4">
            Back to sign in
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

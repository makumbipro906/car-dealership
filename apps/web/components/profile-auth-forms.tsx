"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

type AuthMode = "sign-in" | "sign-up"

const fieldClass = "mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"
const buttonClass = "flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#6f3a70] disabled:cursor-wait disabled:opacity-70"

function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again."
}

export function ProfileAuthForm({
  authError,
  enabled = true,
  allowSignUp = true,
  redirectTo = "/profile",
  initialMode = "sign-in",
}: {
  authError?: string
  enabled?: boolean
  allowSignUp?: boolean
  redirectTo?: string
  initialMode?: AuthMode
}) {
  const [mode, setMode] = useState<AuthMode>(
    allowSignUp ? initialMode : "sign-in"
  )
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(authError || "")
  const [message, setMessage] = useState("")
  const isSigningUp = allowSignUp && mode === "sign-up"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    setMessage("")

    try {
      const formData = new FormData(event.currentTarget)
      const email = String(formData.get("email") || "").trim()
      const password = String(formData.get("password") || "")
      const supabase = createSupabaseBrowserClient()

      if (isSigningUp) {
        const confirmPassword = String(formData.get("confirmPassword") || "")
        if (password !== confirmPassword) {
          setError("Your passwords do not match.")
          return
        }

        const fullName = String(formData.get("fullName") || "").trim()
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
          },
        })

        if (signUpError) throw signUpError
        if (data.session) {
          window.location.assign(redirectTo)
          return
        }

        setMessage("Account created. Check your email for a confirmation link, then sign in.")
      } else {
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        if (!data.session) {
          throw new Error(
            "Sign-in did not create an active session. Check your email verification or reset your password."
          )
        }
        window.location.assign(redirectTo)
      }
    } catch (authError) {
      setError(messageFrom(authError))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mt-7">
      {allowSignUp ? (
        <div className="grid grid-cols-2 rounded-full bg-[#f6f3f7] p-1" role="tablist" aria-label="Account options">
          {(["sign-in", "sign-up"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={mode === option}
              onClick={() => {
                setMode(option)
                setError("")
                setMessage("")
              }}
              className={`min-h-10 rounded-full px-4 text-sm font-bold transition ${mode === option ? "bg-white text-[#171219] shadow-sm" : "text-[#716977]"}`}
            >
              {option === "sign-in" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm font-bold text-[#625b67]">Administrator sign-in</p>
      )}

      <form onSubmit={submit} className="mt-6 grid gap-4">
        {isSigningUp && (
          <label className="text-xs font-bold text-[#625b67]">
            Full name
            <input name="fullName" autoComplete="name" required disabled={!enabled} className={fieldClass} />
          </label>
        )}
        <label className="text-xs font-bold text-[#625b67]">
          Email address
          <input name="email" type="email" autoComplete="email" required disabled={!enabled} className={fieldClass} />
        </label>
        <label className="text-xs font-bold text-[#625b67]">
          Password
          <input name="password" type="password" minLength={8} autoComplete={isSigningUp ? "new-password" : "current-password"} required disabled={!enabled} className={fieldClass} />
        </label>
        {isSigningUp && (
          <label className="text-xs font-bold text-[#625b67]">
            Confirm password
            <input name="confirmPassword" type="password" minLength={8} autoComplete="new-password" required disabled={!enabled} className={fieldClass} />
          </label>
        )}
        {!isSigningUp && (
          <div className="-mt-1 text-right">
            <Link href="/profile/forgot-password" className="text-xs font-semibold text-[#6f3a70] underline underline-offset-4">
              Forgot password?
            </Link>
          </div>
        )}
        <button type="submit" disabled={pending || !enabled} className={buttonClass}>
          {pending ? "Please wait…" : isSigningUp ? "Create your account" : "Sign in with email"}
        </button>
      </form>

      {error && <p role="alert" className="mt-4 text-sm leading-6 text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 text-sm leading-6 text-[#386b40]">{message}</p>}
      <p className="mt-5 text-xs leading-5 text-[#716977]">
        By continuing, you agree to use your account responsibly. Your password is handled securely by Supabase Auth and is never stored by this site.
      </p>
    </div>
  )
}

export function SignOutButton({ redirectTo = "/profile" }: { redirectTo?: string }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function signOut() {
    setPending(true)
    setError("")

    try {
      const { error: signOutError } = await createSupabaseBrowserClient().auth.signOut()
      if (signOutError) throw signOutError
      window.location.assign(redirectTo)
    } catch (authError) {
      setError(messageFrom(authError))
      setPending(false)
    }
  }

  return (
    <div>
      <button type="button" onClick={signOut} disabled={pending} className="min-h-11 w-full rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold text-[#171219] transition hover:bg-[#f6f3f7] disabled:opacity-70">
        {pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </div>
  )
}

export function PasswordResetRequestForm() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    setMessage("")

    try {
      const formData = new FormData(event.currentTarget)
      const email = String(formData.get("email") || "").trim()
      const { error: resetError } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/profile/reset-password`,
      })
      if (resetError) throw resetError
      setMessage("If an account exists for that email, a password reset link is on its way.")
    } catch (authError) {
      setError(messageFrom(authError))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-4">
      <label className="text-xs font-bold text-[#625b67]">
        Email address
        <input name="email" type="email" autoComplete="email" required className={fieldClass} />
      </label>
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Sending…" : "Send password reset link"}
      </button>
      {error && <p role="alert" className="text-sm leading-6 text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm leading-6 text-[#386b40]">{message}</p>}
    </form>
  )
}

export function UpdatePasswordForm() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    setMessage("")

    const formData = new FormData(event.currentTarget)
    const password = String(formData.get("password") || "")
    const confirmPassword = String(formData.get("confirmPassword") || "")

    if (password !== confirmPassword) {
      setError("Your passwords do not match.")
      setPending(false)
      return
    }

    try {
      const { error: updateError } = await createSupabaseBrowserClient().auth.updateUser({ password })
      if (updateError) throw updateError
      setMessage("Password updated. You can now sign in with your new password.")
      window.setTimeout(() => window.location.assign("/profile"), 1200)
    } catch (authError) {
      setError(messageFrom(authError))
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-4">
      <label className="text-xs font-bold text-[#625b67]">
        New password
        <input name="password" type="password" minLength={8} autoComplete="new-password" required className={fieldClass} />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Confirm new password
        <input name="confirmPassword" type="password" minLength={8} autoComplete="new-password" required className={fieldClass} />
      </label>
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Updating…" : "Update password"}
      </button>
      {error && <p role="alert" className="text-sm leading-6 text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm leading-6 text-[#386b40]">{message}</p>}
    </form>
  )
}

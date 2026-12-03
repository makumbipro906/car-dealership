"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

const fieldClass =
  "mt-2 min-h-12 w-full rounded-xl border border-[#ded5e1] bg-white px-4 text-sm font-medium text-[#171219] outline-[#c98bc9] transition focus:border-[#9e579e]"

export function ProfileDetailsForm({
  initialName,
  initialEmail,
  emailConfirmed,
}: {
  initialName: string
  initialEmail: string
  emailConfirmed: boolean
}) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [email, setEmail] = useState(initialEmail)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    setMessage("")

    const nextName = name.trim()
    const nextEmail = email.trim()
    if (!nextName) {
      setError("Enter your name before saving.")
      setPending(false)
      return
    }

    const emailChanged = nextEmail.toLowerCase() !== initialEmail.toLowerCase()
    const updates: { data?: Record<string, string>; email?: string } = {}
    if (nextName !== initialName) updates.data = { full_name: nextName }
    if (emailChanged) updates.email = nextEmail

    if (!updates.data && !updates.email) {
      setMessage("Your profile details are already up to date.")
      setPending(false)
      return
    }

    try {
      const { error: updateError } =
        await createSupabaseBrowserClient().auth.updateUser(updates)
      if (updateError) throw updateError
      setMessage(
        emailChanged
          ? "Check your new email address to confirm the change. Your current email stays active until then."
          : "Your profile details have been updated."
      )
      router.refresh()
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Your profile could not be updated. Please try again."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <label className="text-xs font-bold text-[#625b67]">
        Full name
        <input
          name="fullName"
          autoComplete="name"
          maxLength={120}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Email address
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={fieldClass}
        />
        <span className="mt-2 block font-normal text-[#8a818d]">
          {emailConfirmed
            ? "Verified account email"
            : "Confirm your email to secure your account"}
        </span>
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70] disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        <Link
          href="/profile/forgot-password"
          className="text-sm font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4"
        >
          Reset password
        </Link>
      </div>
      {error && (
        <p role="alert" className="text-sm leading-6 text-red-700 sm:col-span-2">
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="text-sm leading-6 text-[#386b40] sm:col-span-2"
        >
          {message}
        </p>
      )}
    </form>
  )
}

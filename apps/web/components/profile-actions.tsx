"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Trash2 } from "lucide-react"

export function DeleteSavedSearchButton({ id }: { id: number }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function remove() {
    if (!window.confirm("Remove this saved search from your profile?")) return
    setPending(true)
    setError("")

    try {
      const response = await fetch("/api/saved-searches", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        throw new Error(result.error || "The saved search could not be removed.")
      }
      router.refresh()
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "The saved search could not be removed."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={() => void remove()}
        disabled={pending}
        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#e5dce7] px-3 text-xs font-bold text-[#716977] transition hover:border-red-200 hover:text-red-700 disabled:opacity-60"
      >
        <Trash2 size={14} aria-hidden="true" />
        {pending ? "Removing…" : "Remove"}
      </button>
      {error && (
        <p role="alert" className="max-w-48 text-right text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

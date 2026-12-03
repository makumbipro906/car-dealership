"use client"

import { useState, type FormEvent } from "react"
import { Bookmark, LoaderCircle } from "lucide-react"

export function SaveSearchForm({ filters }: { filters: Record<string, string> }) {
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage("")
    try {
      const response = await fetch("/api/saved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, filters }),
      })
      const result = await response.json() as { error?: string }
      if (response.status === 401) {
        const returnTo = `${window.location.pathname}${window.location.search}`
        window.location.assign(`/profile?next=${encodeURIComponent(returnTo)}`)
        return
      }
      if (!response.ok) throw new Error(result.error || "Search could not be saved.")
      setName("")
      setMessage("Search saved to your profile.")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Search could not be saved.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
      <label className="text-xs font-bold text-[#716977]">
        Save this search
        <input value={name} onChange={(event) => setName(event.currentTarget.value)} maxLength={80} required placeholder="e.g. Kampala SUVs" className="mt-2 min-h-10 rounded-lg border border-[#ded5e1] px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]" />
      </label>
      <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#d4cad7] px-4 text-xs font-bold disabled:opacity-60">
        {pending ? <LoaderCircle size={14} className="animate-spin" /> : <Bookmark size={14} />} Save search
      </button>
      {message && <span role="status" className="text-xs text-[#625b67]">{message}</span>}
    </form>
  )
}

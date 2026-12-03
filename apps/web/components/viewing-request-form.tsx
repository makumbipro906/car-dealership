"use client"

import { useState, type FormEvent } from "react"
import { CalendarClock, CheckCircle2, LoaderCircle } from "lucide-react"
import Link from "next/link"

export function ViewingRequestForm({ vehicleId }: { vehicleId: number }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [requested, setRequested] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    const form = event.currentTarget
    const formData = new FormData(form)
    try {
      const response = await fetch("/api/viewing-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId,
          preferredAt: formData.get("preferredAt"),
          requestType: formData.get("requestType"),
          message: formData.get("message"),
        }),
      })
      const result = await response.json() as { error?: string }
      if (response.status === 401) {
        window.location.assign(`/profile?next=%2Fvehicle%2F${vehicleId}`)
        return
      }
      if (!response.ok) throw new Error(result.error || "Your viewing request could not be saved.")
      setRequested(true)
      form.reset()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Your request could not be sent.")
    } finally {
      setPending(false)
    }
  }

  if (requested) {
    return <p role="status" className="mt-5 flex items-center gap-2 rounded-lg bg-[#edf6ee] p-3 text-sm text-[#386b40]"><CheckCircle2 size={17} /> Request saved. The team will follow up to confirm availability and timing.</p>
  }

  return (
    <form onSubmit={submit} className="mt-6 border-t border-[#e8e1ea] pt-5">
      <h2 className="flex items-center gap-2 font-bold"><CalendarClock size={18} className="text-[#824882]" /> Request a viewing</h2>
      <p className="mt-2 text-xs leading-5 text-[#716977]">Your request is saved to your account, then the team will contact you to confirm. This is not a confirmed booking.</p>
      <label className="mt-4 block text-xs font-bold text-[#625b67]">
        Preferred date and time (optional)
        <input name="preferredAt" type="datetime-local" className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]" />
      </label>
      <label className="mt-3 block text-xs font-bold text-[#625b67]">
        Request type
        <select name="requestType" className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
          <option value="viewing">View the car</option>
          <option value="test_drive">Ask about a test drive</option>
        </select>
      </label>
      <label className="mt-3 block text-xs font-bold text-[#625b67]">
        Message (optional)
        <textarea name="message" rows={3} maxLength={1000} className="mt-2 w-full rounded-lg border border-[#ded5e1] px-3 py-2 text-sm font-medium text-[#171219] outline-[#c98bc9]" />
      </label>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={pending} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#d4cad7] px-4 text-sm font-bold transition hover:bg-[#f6f3f7] disabled:opacity-60">
        {pending ? <><LoaderCircle size={16} className="animate-spin" /> Saving request…</> : "Send viewing request"}
      </button>
      <p className="mt-3 text-center text-xs text-[#716977]">Have an account? <Link href="/profile" className="font-bold underline underline-offset-2">View your requests</Link></p>
    </form>
  )
}

"use client"

import { useState } from "react"
import { LoaderCircle } from "lucide-react"
import { readAdminResponse } from "@/components/admin/admin-response"

export function SellerOfferResponse({ submissionId }: { submissionId: string }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function respond(accepted: boolean) {
    setPending(true)
    setError("")
    try {
      const response = await fetch(
        `/api/seller-submissions/${encodeURIComponent(submissionId)}/offer-response`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accepted }),
        }
      )
      await readAdminResponse(response)
      window.location.reload()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your response could not be saved.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mt-4">
      <p className="text-xs leading-5 text-[#625b67]">
        This is an offer for your review, not a completed sale. You can accept
        or decline it here; the team may still need to verify the vehicle in
        person.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => void respond(true)}
          className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#386b40] px-4 text-xs font-bold text-white disabled:opacity-60"
        >
          {pending ? <LoaderCircle size={14} className="animate-spin" /> : "Accept offer"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => void respond(false)}
          className="inline-flex min-h-9 items-center justify-center rounded-full border border-[#ded5e1] px-4 text-xs font-bold text-[#625b67] disabled:opacity-60"
        >
          Decline
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  )
}

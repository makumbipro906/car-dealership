"use client"

import { ArrowRight, MessageCircle } from "lucide-react"
import { useState, type FormEvent } from "react"
import { ugandanLocations } from "./dealership-data"
import { whatsappHref } from "@/lib/contact"

type WhatsAppEnquiryFormProps = {
  kind: "valuation" | "finance"
}

const fieldClass = "mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"

export function WhatsAppEnquiryForm({ kind }: WhatsAppEnquiryFormProps) {
  const [status, setStatus] = useState("")

  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = Object.fromEntries(formData.entries())
    const fields = kind === "valuation"
      ? [
          ["Vehicle", [values.make, values.model].filter(Boolean).join(" ")],
          ["Year", values.year],
          ["Mileage", values.mileage],
          ["Expected price", values.price],
          ["Area", values.location],
          ["Condition notes", values.notes],
        ]
      : [
          ["Vehicle or budget", values.vehicle],
          ["Budget in UGX", values.budget],
          ["Deposit range", values.deposit],
          ["Area", values.location],
          ["Questions", values.notes],
        ]

    const message = [
      kind === "valuation" ? "I'd like to discuss a vehicle valuation or trade-in." : "I'd like to ask about vehicle finance options.",
      `Name: ${values.name}`,
      `Phone/WhatsApp: ${values.contact}`,
      ...fields.filter(([, value]) => typeof value === "string" && value.trim()).map(([label, value]) => `${label}: ${value}`),
      "",
      "Please explain the next steps. I understand this is an enquiry, not a confirmed valuation, finance offer or approval.",
    ].join("\n")

    window.open(whatsappHref(message), "_blank", "noopener,noreferrer")
    setStatus("A message draft has been opened. Review it and press Send in WhatsApp; nothing has been submitted or saved here.")
  }

  const isValuation = kind === "valuation"

  return (
    <form onSubmit={submitEnquiry} className="grid gap-4 rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
      <label className="text-xs font-bold text-[#625b67]">
        Your name
        <input name="name" required autoComplete="name" className={fieldClass} />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Phone or WhatsApp
        <input name="contact" type="tel" required autoComplete="tel" className={fieldClass} />
      </label>

      {isValuation ? (
        <>
          <label className="text-xs font-bold text-[#625b67]">Make<input name="make" required placeholder="e.g. Toyota" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Model<input name="model" required placeholder="e.g. RAV4" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Year<input name="year" type="number" min="1950" max={new Date().getFullYear() + 1} required className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Mileage<input name="mileage" placeholder="e.g. 85,000 km" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">Expected price (UGX, optional)<input name="price" inputMode="numeric" placeholder="If you have one in mind" className={fieldClass} /></label>
        </>
      ) : (
        <>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">Vehicle or budget you have in mind<input name="vehicle" placeholder="e.g. Toyota Harrier or a budget range" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Budget (UGX, optional)<input name="budget" inputMode="numeric" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Deposit range (optional)<input name="deposit" placeholder="Share only if comfortable" className={fieldClass} /></label>
        </>
      )}

      <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
        Where are you based?
        <select name="location" defaultValue="" className={fieldClass}>
          <option value="">Choose an area (optional)</option>
          {ugandanLocations.map((location) => <option key={location} value={location}>{location}</option>)}
        </select>
      </label>
      <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
        {isValuation ? "Condition or anything else we should know" : "What would you like to understand? (optional)"}
        <textarea name="notes" rows={3} className={`${fieldClass} py-3`} />
      </label>

      <p className="text-xs leading-5 text-[#716977] sm:col-span-2">
        This demo does not store or send your details. We’ll prepare an editable WhatsApp draft; you choose the recipient and send it yourself. A valuation or finance decision is not guaranteed.
      </p>
      <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#6f3a70] sm:col-span-2">
        <MessageCircle size={16} /> {isValuation ? "Prepare valuation enquiry" : "Prepare finance enquiry"} <ArrowRight size={16} />
      </button>
      <p role="status" aria-live="polite" className="text-xs leading-5 text-[#625b67] sm:col-span-2">{status}</p>
    </form>
  )
}

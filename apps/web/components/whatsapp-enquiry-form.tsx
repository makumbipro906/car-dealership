"use client"

import { ArrowRight, MessageCircle } from "lucide-react"
import { useState, type FormEvent } from "react"
import { ugandanLocations } from "./dealership-data"
import { whatsappHref } from "@/lib/contact"

type EnquiryKind = "valuation" | "finance" | "service" | "general"

type WhatsAppEnquiryFormProps = {
  kind: EnquiryKind
}

const fieldClass = "mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"

const introductions: Record<EnquiryKind, string> = {
  valuation: "I'd like to discuss a vehicle valuation or trade-in.",
  finance: "I'd like to ask about vehicle finance options.",
  service: "I'd like to book a service or ask about a repair.",
  general: "I'd like to ask a question about Orchid Motors.",
}

export function WhatsAppEnquiryForm({ kind }: WhatsAppEnquiryFormProps) {
  const [status, setStatus] = useState("")

  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = Object.fromEntries(formData.entries())
    const common = [
      ["Name", values.name],
      ["Phone/WhatsApp", values.contact],
    ]
    const fields =
      kind === "valuation"
        ? [
            ["Vehicle", [values.make, values.model].filter(Boolean).join(" ")],
            ["Year", values.year],
            ["Mileage", values.mileage],
            ["Expected price", values.price],
            ["Area", values.location],
            ["Condition notes", values.notes],
          ]
        : kind === "finance"
          ? [
              ["Vehicle or budget", values.vehicle],
              ["Budget in UGX", values.budget],
              ["Deposit range", values.deposit],
              ["Area", values.location],
              ["Questions", values.notes],
            ]
          : kind === "service"
            ? [
                ["Vehicle", values.vehicle],
                ["Registration", values.registration],
                ["Service needed", values.serviceType],
                ["Preferred date", values.preferredDate],
                ["Area", values.location],
                ["Notes", values.notes],
              ]
            : [
                ["Topic", values.subject],
                ["Message", values.message],
              ]

    const message = [
      introductions[kind],
      ...common.filter(([, value]) => typeof value === "string" && value.trim()).map(([label, value]) => `${label}: ${value}`),
      ...fields.filter(([, value]) => typeof value === "string" && value.trim()).map(([label, value]) => `${label}: ${value}`),
      "",
      "Please explain the next steps. I understand this is an enquiry, not a confirmed valuation, booking or finance approval.",
    ].join("\n")

    window.open(whatsappHref(message), "_blank", "noopener,noreferrer")
    setStatus("A WhatsApp chat with the dealership has opened with your details filled in. Review the message and press Send.")
  }

  const isValuation = kind === "valuation"
  const isFinance = kind === "finance"
  const isService = kind === "service"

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

      {isValuation && (
        <>
          <label className="text-xs font-bold text-[#625b67]">Make<input name="make" required placeholder="e.g. Toyota" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Model<input name="model" required placeholder="e.g. RAV4" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Year<input name="year" type="number" min="1950" max={new Date().getFullYear() + 1} required className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Mileage<input name="mileage" placeholder="e.g. 85,000 km" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">Expected price (UGX, optional)<input name="price" inputMode="numeric" placeholder="If you have one in mind" className={fieldClass} /></label>
        </>
      )}

      {isFinance && (
        <>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">Vehicle or budget you have in mind<input name="vehicle" placeholder="e.g. Toyota Harrier or a budget range" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Budget (UGX, optional)<input name="budget" inputMode="numeric" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Deposit range (optional)<input name="deposit" placeholder="Share only if comfortable" className={fieldClass} /></label>
        </>
      )}

      {isService && (
        <>
          <label className="text-xs font-bold text-[#625b67]">Vehicle (make and model)<input name="vehicle" required placeholder="e.g. Toyota Prado 2018" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">Registration (optional)<input name="registration" placeholder="e.g. UBJ 123A" className={fieldClass} /></label>
          <label className="text-xs font-bold text-[#625b67]">
            Service needed
            <select name="serviceType" required defaultValue="" className={fieldClass}>
              <option value="" disabled>Choose a service</option>
              <option>Interim service</option>
              <option>Full service</option>
              <option>Diagnostics or warning light</option>
              <option>Brakes or tyres</option>
              <option>Air conditioning</option>
              <option>Pre-purchase inspection</option>
              <option>Other repair</option>
            </select>
          </label>
          <label className="text-xs font-bold text-[#625b67]">Preferred date<input name="preferredDate" type="date" className={fieldClass} /></label>
        </>
      )}

      {kind === "general" && (
        <>
          <label className="text-xs font-bold text-[#625b67]">
            Topic
            <select name="subject" defaultValue="" className={fieldClass}>
              <option value="">General enquiry</option>
              <option>Buying a car</option>
              <option>Selling or part exchange</option>
              <option>Finance</option>
              <option>Servicing</option>
              <option>Warranty or aftercare</option>
              <option>Documents and handover</option>
            </select>
          </label>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">How can we help?<textarea name="message" rows={4} required className={`${fieldClass} py-3`} /></label>
        </>
      )}

      {(isValuation || isFinance || isService) && (
        <>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
            Where are you based?
            <select name="location" defaultValue="" className={fieldClass}>
              <option value="">Choose an area (optional)</option>
              {ugandanLocations.map((location) => <option key={location} value={location}>{location}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
            {isValuation ? "Condition or anything else we should know" : isService ? "Describe the issue or anything we should prepare for" : "What would you like to understand? (optional)"}
            <textarea name="notes" rows={3} className={`${fieldClass} py-3`} />
          </label>
        </>
      )}

      <p className="text-xs leading-5 text-[#716977] sm:col-span-2">
        Your details go into a WhatsApp message that you review and send yourself. Nothing is stored on this site. A valuation, booking or finance approval is not confirmed until the team replies.
      </p>
      <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#6f3a70] sm:col-span-2">
        <MessageCircle size={16} aria-hidden="true" />
        {isValuation ? "Prepare valuation enquiry" : isFinance ? "Prepare finance enquiry" : isService ? "Prepare service request" : "Prepare message"}
        <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p role="status" aria-live="polite" className="text-xs leading-5 text-[#625b67] sm:col-span-2">{status}</p>
    </form>
  )
}

"use client"

import { ArrowRight, MessageCircle } from "lucide-react"
import { useState, type FormEvent } from "react"
import { whatsappHref } from "@/lib/contact"

const fieldClass =
  "mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"

export function VehicleSourcingForm() {
  const [status, setStatus] = useState("")

  function prepareRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const entries = Object.fromEntries(formData.entries())
    const support = formData.getAll("support").join(", ")
    const message = [
      "Hello Orchid Motors, I would like to ask about sourcing a vehicle in Uganda.",
      `Name: ${entries.name}`,
      `Phone/WhatsApp: ${entries.contact}`,
      `Vehicle type: ${entries.vehicleType}`,
      `Make, model or requirements: ${entries.requirements || "Not specified"}`,
      `Quantity: ${entries.quantity}`,
      `Budget (UGX): ${entries.budget || "Not specified"}`,
      `Steering preference: ${entries.steering}`,
      `Delivery district: ${entries.district || "Not specified"}`,
      `Additional help requested: ${support || "None specified"}`,
      "",
      "Please confirm whether the vehicle can be sourced, the exact specification, total costs, timing, inspection and delivery arrangements. I understand this request does not reserve a vehicle or confirm availability.",
    ].join("\n")

    window.open(whatsappHref(message), "_blank", "noopener,noreferrer")
    setStatus(
      "WhatsApp opened with an editable request. Review it and press Send; nothing has been sent or saved by this site."
    )
  }

  return (
    <form
      onSubmit={prepareRequest}
      className="grid gap-4 rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7"
    >
      <label className="text-xs font-bold text-[#625b67]">
        Your name
        <input
          name="name"
          required
          maxLength={100}
          autoComplete="name"
          className={fieldClass}
        />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Phone or WhatsApp
        <input
          name="contact"
          type="tel"
          required
          maxLength={30}
          autoComplete="tel"
          className={fieldClass}
        />
      </label>
      <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
        Vehicle type
        <select
          name="vehicleType"
          required
          defaultValue=""
          className={fieldClass}
        >
          <option value="" disabled>
            Choose a vehicle type
          </option>
          <option>Car or SUV</option>
          <option>4x4 / off-road</option>
          <option>Pickup</option>
          <option>Van / MPV</option>
          <option>Bus</option>
          <option>Truck / commercial</option>
          <option>Special-purpose vehicle</option>
          <option>Not sure — advise me</option>
        </select>
      </label>
      <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
        Make, model or specifications
        <textarea
          name="requirements"
          rows={3}
          maxLength={600}
          placeholder="For example: Toyota Hilux, 4x4, automatic; or describe your fleet needs."
          className={`${fieldClass} py-3`}
        />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Number of vehicles
        <input
          name="quantity"
          type="number"
          min="1"
          max="1000"
          step="1"
          defaultValue="1"
          required
          className={fieldClass}
        />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Budget per vehicle (UGX, optional)
        <input
          name="budget"
          type="number"
          min="0"
          step="100000"
          inputMode="numeric"
          className={fieldClass}
        />
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Steering preference
        <select
          name="steering"
          defaultValue="Right-hand drive preferred"
          className={fieldClass}
        >
          <option>Right-hand drive preferred</option>
          <option>Right-hand drive required</option>
          <option>Either side is acceptable</option>
          <option>Not sure — advise me</option>
        </select>
      </label>
      <label className="text-xs font-bold text-[#625b67]">
        Delivery district (optional)
        <input
          name="district"
          maxLength={100}
          placeholder="e.g. Kampala, Gulu or Mbarara"
          className={fieldClass}
        />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="text-xs font-bold text-[#625b67]">
          Other help to discuss (optional)
        </legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            ["inspection", "Vehicle inspection"],
            ["delivery", "Transport or delivery"],
            ["parts", "Spare parts or after-sales"],
          ].map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-[#ded5e1] px-3 text-xs font-semibold text-[#625b67]"
            >
              <input
                name="support"
                type="checkbox"
                value={value}
                className="accent-[#824882]"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs leading-5 text-[#716977] sm:col-span-2">
        This prepares an editable WhatsApp message; it is not sent or stored by
        this site. Ask the team to confirm stock, specification, total cost,
        import/registration details, timing and delivery before paying or
        travelling. A request does not reserve a vehicle.
      </p>
      <button
        type="submit"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#6f3a70] sm:col-span-2"
      >
        <MessageCircle size={16} aria-hidden="true" />
        Prepare sourcing request
        <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p
        role="status"
        aria-live="polite"
        className="text-xs leading-5 text-[#625b67] sm:col-span-2"
      >
        {status}
      </p>
    </form>
  )
}

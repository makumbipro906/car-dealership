"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  ArrowDown,
  ArrowUp,
  ArrowRight,
  Camera,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
  X,
} from "lucide-react"
import Link from "next/link"
import { brands } from "./dealership-data"
import { prepareVehiclePhoto } from "@/lib/vehicle-photo"
import {
  emptyVehicleSubmissionDetails,
  isVehicleSubmissionDetails,
  vehicleSubmissionChoices,
  type VehicleSubmissionDetails,
} from "@/lib/vehicle-submission-details"

const fieldClass =
  "mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9] disabled:bg-[#f6f3f7]"
const maxPhotoCount = 10
const maxPhotoSize = 8 * 1024 * 1024

function messageFrom(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again."
}

function validatePhotos(photos: File[]) {
  if (!photos.length) return "Add at least one photo of your vehicle."
  if (photos.length > maxPhotoCount)
    return `Choose no more than ${maxPhotoCount} photos.`
  if (
    photos.some(
      (photo) => photo.type !== "image/jpeg" || photo.size > maxPhotoSize
    )
  )
    return "One of the prepared photos is too large. Remove it and try again."
  if (photos.reduce((total, photo) => total + photo.size, 0) > 20 * 1024 * 1024)
    return "Prepared photos must total 20 MB or less."
  return ""
}

function hasValidPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "")
  return digits.length >= 7 && digits.length <= 15
}

function selectedChoice<T extends string>(
  choices: readonly T[],
  value: string
): T | "" {
  return choices.find((choice) => choice === value) ?? ""
}

export function VehicleSubmissionForm({
  userEmail,
  initialName,
  initialPhone,
}: {
  userEmail: string
  initialName: string
  initialPhone: string
}) {
  const [intent, setIntent] = useState<"sell" | "trade">("sell")
  const [sameWhatsApp, setSameWhatsApp] = useState(true)
  const [vehicleDetails, setVehicleDetails] =
    useState<VehicleSubmissionDetails>(emptyVehicleSubmissionDetails)
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [preparingPhotos, setPreparingPhotos] = useState(false)
  const [submissionId, setSubmissionId] = useState("")

  useEffect(() => {
    const previews = photos.map((photo) => URL.createObjectURL(photo))
    setPhotoPreviews(previews)
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [photos])

  async function addPhotos(selectedPhotos: File[]) {
    if (!selectedPhotos.length) return
    if (photos.length + selectedPhotos.length > maxPhotoCount) {
      setError(`Choose no more than ${maxPhotoCount} photos.`)
      return
    }

    setPreparingPhotos(true)
    setError("")
    try {
      const prepared: File[] = []
      for (const photo of selectedPhotos) {
        prepared.push(await prepareVehiclePhoto(photo))
      }
      const nextPhotos = [...photos, ...prepared]
      const photoError = validatePhotos(nextPhotos)
      if (photoError) throw new Error(photoError)
      setPhotos(nextPhotos)
    } catch (photoError) {
      setError(messageFrom(photoError))
    } finally {
      setPreparingPhotos(false)
    }
  }

  function movePhoto(index: number, direction: -1 | 1) {
    setPhotos((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const reordered = [...current]
      const currentPhoto = reordered[index]
      const targetPhoto = reordered[target]
      if (!currentPhoto || !targetPhoto) return current
      reordered[index] = targetPhoto
      reordered[target] = currentPhoto
      return reordered
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    const form = event.currentTarget
    const formData = new FormData(form)
    if (!isVehicleSubmissionDetails(vehicleDetails)) {
      setError("Complete the vehicle details and confirm you can arrange the sale.")
      return
    }
    formData.set("vehicleDetails", JSON.stringify(vehicleDetails))
    formData.delete("photos")
    photos.forEach((photo) => formData.append("photos", photo))
    const photoError = validatePhotos(photos)
    if (photoError) {
      setError(photoError)
      return
    }

    const fullName = String(formData.get("fullName") || "").trim()
    const year = Number(formData.get("year"))
    const mileageInput = String(formData.get("mileageKm") || "").trim()
    const priceInput = String(formData.get("askingPrice") || "").trim()
    const desiredVehicle = String(formData.get("desiredVehicle") || "").trim()
    const contactPhone = String(formData.get("contactPhone") || "").trim()
    const whatsappPhone = sameWhatsApp
      ? contactPhone
      : String(formData.get("whatsappPhone") || "").trim()
    const mileageKm = mileageInput ? Number(mileageInput) : null
    const askingPriceUgx = priceInput ? Number(priceInput) : null

    if (
      !hasValidPhoneNumber(contactPhone) ||
      !hasValidPhoneNumber(whatsappPhone)
    ) {
      setError(
        "Enter a valid phone number and WhatsApp number, including the country code if possible."
      )
      return
    }
    if (
      !Number.isInteger(year) ||
      year < 1886 ||
      year > new Date().getFullYear() + 1
    ) {
      setError("Enter a valid model year.")
      return
    }
    if (
      mileageKm !== null &&
      (!Number.isSafeInteger(mileageKm) || mileageKm < 0)
    ) {
      setError("Enter a valid non-negative mileage.")
      return
    }
    if (
      askingPriceUgx !== null &&
      (!Number.isSafeInteger(askingPriceUgx) || askingPriceUgx < 0)
    ) {
      setError("Enter a valid asking price in UGX.")
      return
    }
    if (intent === "trade" && !desiredVehicle) {
      setError("Tell us what vehicle you would like to trade for.")
      return
    }

    setPending(true)

    try {
      const response = await fetch("/api/seller-submissions", {
        method: "POST",
        body: formData,
      })
      const result = (await response.json()) as { id?: string; error?: string }
      if (!response.ok)
        throw new Error(
          result.error || "Vehicle request could not be submitted."
        )
      if (!result.id)
        throw new Error("The server did not confirm the vehicle request.")

      setSubmissionId(result.id)
      setPhotos([])
      setVehicleDetails(emptyVehicleSubmissionDetails)
      setIntent("sell")
      setSameWhatsApp(true)
      form.reset()
    } catch (submissionError) {
      setError(messageFrom(submissionError))
    } finally {
      setPending(false)
    }
  }

  if (submissionId) {
    return (
      <section
        className="rounded-2xl border border-[#cfe2d1] bg-white p-6 shadow-sm sm:p-8"
        aria-live="polite"
      >
        <span className="grid size-12 place-items-center rounded-full bg-[#e7f3e8] text-[#386b40]">
          <CheckCircle2 size={24} />
        </span>
        <p className="mt-5 text-xs font-bold tracking-[0.18em] text-[#386b40] uppercase">
          Request received
        </p>
        <h2 className="mt-2 font-serif text-3xl">
          We’ll follow up about your vehicle.
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#625b67]">
          Your photos and details are saved privately for the Orchid Motors team
          to review. This is not a published listing or a confirmed valuation.
        </p>
        <p className="mt-4 text-xs text-[#716977]">Reference: {submissionId}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSubmissionId("")}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
          >
            Submit another vehicle <ArrowRight size={15} />
          </button>
          <Link
            href="/profile"
            className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
          >
            View account
          </Link>
        </div>
      </section>
    )
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-6 rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-sm sm:p-7"
    >
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#824882] uppercase">
          Vehicle details
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="text-xs font-bold text-[#625b67]">
              What would you like to do?
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {(["sell", "trade"] as const).map((option) => (
                <label
                  key={option}
                  className={`flex min-h-12 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-semibold capitalize transition ${intent === option ? "border-[#9e579e] bg-[#f7eff7] text-[#6f3a70]" : "border-[#ded5e1] bg-white text-[#625b67]"}`}
                >
                  <input
                    type="radio"
                    name="intent"
                    value={option}
                    checked={intent === option}
                    onChange={() => setIntent(option)}
                    className="sr-only"
                  />
                  {option === "trade" ? "Trade in" : "Sell my car"}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="text-xs font-bold text-[#625b67]">
            Make
            <select name="make" required className={fieldClass} defaultValue="">
              <option value="" disabled>
                Select a make
              </option>
              {brands.map((brand) => (
                <option key={brand.slug} value={brand.name}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Model
            <input
              name="model"
              required
              maxLength={100}
              placeholder="e.g. Harrier"
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Year
            <input
              name="year"
              type="number"
              min="1886"
              max={new Date().getFullYear() + 1}
              required
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Mileage (km, optional)
            <input
              name="mileageKm"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
            Asking price (UGX, optional)
            <input
              name="askingPrice"
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              className={fieldClass}
            />
          </label>
          {intent === "trade" && (
            <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
              What would you like to trade for?
              <input
                name="desiredVehicle"
                required
                maxLength={150}
                placeholder="Make, model or type of vehicle"
                className={fieldClass}
              />
            </label>
          )}
            <div className="grid gap-4 rounded-xl bg-[#fbf9fc] p-4 sm:col-span-2 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h3 className="text-sm font-bold text-[#171219]">
                  Details that help us assess the car
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#716977]">
                  These are common Uganda-market listing details. Choose “Not
                  sure” when you do not know.
                </p>
              </div>
              <label className="text-xs font-bold text-[#625b67]">
                Body type
                <select
                  required
                  value={vehicleDetails.bodyType}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      bodyType: selectedChoice(vehicleSubmissionChoices.bodyType, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Select body type</option>
                  {vehicleSubmissionChoices.bodyType.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Condition
                <select
                  required
                  value={vehicleDetails.condition}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      condition: selectedChoice(vehicleSubmissionChoices.condition, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Select condition</option>
                  {vehicleSubmissionChoices.condition.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Fuel
                <select
                  required
                  value={vehicleDetails.fuel}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      fuel: selectedChoice(vehicleSubmissionChoices.fuel, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Select fuel</option>
                  {vehicleSubmissionChoices.fuel.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Transmission
                <select
                  required
                  value={vehicleDetails.transmission}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      transmission: selectedChoice(vehicleSubmissionChoices.transmission, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Select transmission</option>
                  {vehicleSubmissionChoices.transmission.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Drivetrain
                <select
                  required
                  value={vehicleDetails.drivetrain}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      drivetrain: selectedChoice(vehicleSubmissionChoices.drivetrain, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Select drivetrain</option>
                  {vehicleSubmissionChoices.drivetrain.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Registration status
                <select
                  required
                  value={vehicleDetails.registrationStatus}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      registrationStatus: selectedChoice(vehicleSubmissionChoices.registrationStatus, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Choose status</option>
                  {vehicleSubmissionChoices.registrationStatus.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Service history
                <select
                  required
                  value={vehicleDetails.serviceHistory}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      serviceHistory: selectedChoice(vehicleSubmissionChoices.serviceHistory, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Choose service history</option>
                  {vehicleSubmissionChoices.serviceHistory.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Accident or damage history
                <select
                  required
                  value={vehicleDetails.accidentHistory}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      accidentHistory: selectedChoice(vehicleSubmissionChoices.accidentHistory, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Choose history</option>
                  {vehicleSubmissionChoices.accidentHistory.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Outstanding finance
                <select
                  required
                  value={vehicleDetails.financeStatus}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      financeStatus: selectedChoice(vehicleSubmissionChoices.financeStatus, event.currentTarget.value),
                    }))
                  }
                  className={fieldClass}
                >
                  <option value="">Choose finance status</option>
                  {vehicleSubmissionChoices.financeStatus.map((choice) => (
                    <option key={choice}>{choice}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#625b67]">
                Exterior colour (optional)
                <input
                  maxLength={60}
                  value={vehicleDetails.exteriorColor}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      exteriorColor: event.currentTarget.value,
                    }))
                  }
                  placeholder="e.g. Pearl white"
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
                Where can we view the car?
                <input
                  required
                  maxLength={120}
                  value={vehicleDetails.location}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      location: event.currentTarget.value,
                    }))
                  }
                  placeholder="Town or district, e.g. Kampala or Jinja"
                  className={fieldClass}
                />
              </label>
              <label className="flex items-start gap-2 text-xs leading-5 font-semibold text-[#625b67] sm:col-span-2">
                <input
                  type="checkbox"
                  required
                  checked={vehicleDetails.sellerAuthorized}
                  onChange={(event) =>
                    setVehicleDetails((current) => ({
                      ...current,
                      sellerAuthorized: event.currentTarget.checked,
                    }))
                  }
                  className="mt-0.5 size-4 accent-[#824882]"
                />
                I own this vehicle or am authorized to arrange its sale or trade-in.
              </label>
            </div>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
            Condition and details
            <textarea
              name="conditionNotes"
              required
              maxLength={3000}
              rows={4}
              placeholder="Describe known faults, warning lights, recent repairs or anything else Orchid Motors should know."
              className={`${fieldClass} py-3`}
            />
          </label>
        </div>
      </div>

      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#824882] uppercase">
          Vehicle photos
        </p>
        <div className="mt-4 rounded-xl border border-dashed border-[#cbb8d1] bg-[#fbf9fc] p-4">
          <label className="block text-xs font-bold text-[#625b67]">
            Choose photos from your device
          <input
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            multiple
            disabled={pending || preparingPhotos}
            onChange={(event) => {
              void addPhotos(Array.from(event.currentTarget.files ?? []))
              event.currentTarget.value = ""
            }}
            className="mt-2 block min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white p-2 text-sm file:mr-3 file:min-h-8 file:rounded-full file:border-0 file:bg-[#f4eaf4] file:px-3 file:text-xs file:font-bold file:text-[#6f3a70]"
          />
          </label>
          <p className="mt-2 text-xs leading-5 text-[#716977]">
            Up to {maxPhotoCount} photos. Your first photo is the cover; use the
            arrows to reorder. JPG, PNG, WebP or HEIC originals up to 24 MB are
            resized, recompressed and stripped of embedded metadata before upload.
          </p>
        </div>
        <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-[#716977]">
          <Camera size={15} className="mt-0.5 shrink-0" />
          Take photos in daylight with the whole car in frame. Avoid filters,
          collages, people and personal documents; you may cover the number
          plate.
        </p>
        <ul className="mt-3 grid gap-2 text-xs leading-5 text-[#625b67] sm:grid-cols-2">
          {[
            "Front three-quarter view",
            "Rear three-quarter view",
            "Both sides",
            "Cabin and seats",
            "Dashboard and odometer",
            "Engine bay, tyres and any known damage",
          ].map((shot) => (
            <li key={shot} className="flex items-start gap-2">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#824882]"
                aria-hidden="true"
              />
              {shot}
            </li>
          ))}
        </ul>
        {preparingPhotos && (
          <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#6f3a70]" aria-live="polite">
            <LoaderCircle size={14} className="animate-spin" />
            Preparing photos for a faster upload…
          </p>
        )}
        {photos.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo, index) => (
              <div
                key={`${photo.name}-${photo.lastModified}-${index}`}
                className="relative overflow-hidden rounded-xl border border-[#e5dce8] bg-[#f6f3f7]"
              >
                {photoPreviews[index] && (
                  <img
                    src={photoPreviews[index]}
                    alt={`Selected vehicle photo ${index + 1}`}
                    className="aspect-[4/3] w-full bg-[#ece7ed] object-contain"
                  />
                )}
                {index === 0 && (
                  <span className="absolute top-2 left-2 rounded-full bg-[#171219]/85 px-2 py-1 text-[10px] font-bold text-white">
                    Cover photo
                  </span>
                )}
                <div className="flex items-center justify-between gap-1 p-2">
                  <p className="min-w-0 truncate text-[10px] text-[#625b67]">
                    {photo.name} · {(photo.size / 1024 / 1024).toFixed(1)} MB
                  </p>
                  <div className="flex shrink-0 items-center">
                    <button
                      type="button"
                      disabled={pending || preparingPhotos || index === 0}
                      onClick={() => movePhoto(index, -1)}
                      aria-label={`Move photo ${index + 1} earlier`}
                      className="grid size-8 place-items-center rounded-full text-[#625b67] hover:bg-white disabled:opacity-40"
                    >
                      <ArrowUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        pending || preparingPhotos || index === photos.length - 1
                      }
                      onClick={() => movePhoto(index, 1)}
                      aria-label={`Move photo ${index + 1} later`}
                      className="grid size-8 place-items-center rounded-full text-[#625b67] hover:bg-white disabled:opacity-40"
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={pending || preparingPhotos}
                      onClick={() =>
                        setPhotos((current) =>
                          current.filter((_, photoIndex) => photoIndex !== index)
                        )
                      }
                      aria-label={`Remove ${photo.name}`}
                      className="grid size-8 place-items-center rounded-full text-[#625b67] hover:bg-white"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#824882] uppercase">
          Your contact details
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-[#625b67]">
            Full name
            <input
              name="fullName"
              required
              maxLength={120}
              autoComplete="name"
              defaultValue={initialName}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67]">
            Account email
            <input
              type="email"
              value={userEmail}
              readOnly
              aria-readonly="true"
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
            Phone number
            <input
              name="contactPhone"
              type="tel"
              required
              maxLength={30}
              autoComplete="tel"
              defaultValue={initialPhone}
              placeholder="+256 7XX XXX XXX"
              className={fieldClass}
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#625b67] sm:col-span-2">
            <input
              type="checkbox"
              checked={sameWhatsApp}
              onChange={(event) => setSameWhatsApp(event.currentTarget.checked)}
              className="size-4 accent-[#824882]"
            />
            My WhatsApp number is the same as my phone number
          </label>
          {!sameWhatsApp && (
            <label className="text-xs font-bold text-[#625b67] sm:col-span-2">
              WhatsApp number
              <input
                name="whatsappPhone"
                type="tel"
                required
                maxLength={30}
                autoComplete="tel"
                placeholder="+256 7XX XXX XXX"
                className={fieldClass}
              />
            </label>
          )}
        </div>
      </div>

      <p className="flex items-start gap-2 rounded-xl bg-[#f6f3f7] p-4 text-xs leading-5 text-[#625b67]">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#824882]" />
        Your contact details and photos are stored privately and shared only
        with the Orchid Motors team to follow up. Submissions are reviewed
        before any listing is published. Do not upload identity documents or
        payment details.
      </p>
      <label className="flex items-start gap-3 rounded-xl border border-[#e5dce8] p-4 text-xs leading-5 text-[#625b67]">
        <input
          name="photoUseConsent"
          type="checkbox"
          value="yes"
          className="mt-0.5 size-4 shrink-0 accent-[#824882]"
        />
        <span>
          I allow Orchid Motors to use selected vehicle photos in a public
          listing if we agree to proceed. My photos remain private unless a
          specific listing is approved.
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm leading-6 text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || preparingPhotos}
        className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#6f3a70] disabled:cursor-wait disabled:opacity-70"
      >
        {pending || preparingPhotos ? (
          <>
            <LoaderCircle size={16} className="animate-spin" />
            {preparingPhotos ? "Preparing photos…" : "Uploading and submitting…"}
          </>
        ) : (
          <>
            Submit {intent === "trade" ? "trade-in" : "vehicle"} for review{" "}
            <ArrowRight size={16} />
          </>
        )}
      </button>
      <p className="text-xs leading-5 text-[#716977]">
        A submission starts a conversation; it is not an instant valuation or a
        promise to buy or sell your vehicle.
      </p>
    </form>
  )
}

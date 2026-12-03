"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react"
import Link from "next/link"
import { formatUGX } from "@/components/dealership-data"
import { prepareVehiclePhoto } from "@/lib/vehicle-photo"
import {
  availabilityBadgeClass,
  emptyListingForm,
  type AdminCatalog,
  type AdminInventoryItem,
  type AdminSubmission,
  type ListingFormState,
} from "./admin-types"
import { readAdminResponse } from "./admin-response"

const fieldClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-none focus:border-[#9e579e] focus:ring-2 focus:ring-[#c98bc9]/30"

export function itemToFormState(item: AdminInventoryItem): ListingFormState {
  return {
    brand: item.brand,
    model: item.model,
    trim: item.trim ?? "",
    category: item.category,
    year: String(item.year),
    priceUgx: String(item.price_ugx),
    mileageKm: item.mileage_km === null ? "" : String(item.mileage_km),
    engineCapacityCc:
      item.engine_capacity_cc === null ? "" : String(item.engine_capacity_cc),
    seatingCapacity:
      item.seating_capacity === null ? "" : String(item.seating_capacity),
    exteriorColor: item.exterior_color ?? "",
    fuel: item.fuel ?? "",
    transmission: item.transmission ?? "",
    drivetrain: item.drivetrain ?? "",
    condition: item.condition ?? "",
    location: item.location ?? "",
    imageUrls: item.image_urls ?? item.image ?? "",
    description: item.description ?? "",
    availability: item.availability,
    isPublished: Boolean(item.is_published),
    isFeatured: Boolean(item.is_featured),
    sourceSubmissionId: item.source_submission_id ?? "",
    sourceSubmissionImageIds: [],
  }
}

export function AdminInventory({
  catalog,
  inventory,
  submissions,
  canApproveSellerListings,
  loading,
  globalQuery,
  drawerOpen,
  editingId,
  form,
  onFormChange,
  onOpenNew,
  onOpenEdit,
  onCloseDrawer,
  onRefresh,
  onNotify,
}: {
  catalog: AdminCatalog
  inventory: AdminInventoryItem[]
  submissions: AdminSubmission[]
  canApproveSellerListings: boolean
  loading: boolean
  globalQuery: string
  drawerOpen: boolean
  editingId: number | null
  form: ListingFormState
  onFormChange: (next: ListingFormState) => void
  onOpenNew: () => void
  onOpenEdit: (item: AdminInventoryItem) => void
  onCloseDrawer: () => void
  onRefresh: () => Promise<void>
  onNotify: (message: string) => void
}) {
  const [localQuery, setLocalQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<
    | "all"
    | "published"
    | "draft"
    | "featured"
    | "available"
    | "reserved"
    | "sold"
  >("all")
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [preparingPhotos, setPreparingPhotos] = useState(false)
  const photoPreparationVersion = useRef(0)

  useEffect(() => {
    if (!drawerOpen) {
      photoPreparationVersion.current += 1
      setPhotos([])
      setPreparingPhotos(false)
    }
  }, [drawerOpen])

  useEffect(() => {
    const previews = photos.map((photo) => URL.createObjectURL(photo))
    setPhotoPreviews(previews)
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [photos])

  const combinedQuery = (localQuery || globalQuery).trim().toLowerCase()

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      if (statusFilter === "published" && !item.is_published) return false
      if (statusFilter === "draft" && item.is_published) return false
      if (statusFilter === "featured" && !item.is_featured) return false
      if (
        (statusFilter === "available" ||
          statusFilter === "reserved" ||
          statusFilter === "sold") &&
        item.availability !== statusFilter
      ) {
        return false
      }
      if (!combinedQuery) return true
      const haystack = [
        item.brand,
        item.model,
        item.trim ?? "",
        String(item.year),
        item.location ?? "",
        item.category_name,
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(combinedQuery)
    })
  }, [inventory, statusFilter, combinedQuery])

  function updateField<K extends keyof ListingFormState>(
    key: K,
    value: ListingFormState[K]
  ) {
    onFormChange({ ...form, [key]: value })
  }

  async function addListingPhotos(selected: File[]) {
    if (!selected.length) return
    const urlCount = form.imageUrls
      .split(/\r?\n/)
      .filter((url) => url.trim()).length
    if (urlCount + form.sourceSubmissionImageIds.length + photos.length + selected.length > 10) {
      onNotify("Choose no more than 10 vehicle photos in total.")
      return
    }

    const preparationVersion = photoPreparationVersion.current
    setPreparingPhotos(true)
    try {
      const prepared: File[] = []
      for (const photo of selected) {
        prepared.push(await prepareVehiclePhoto(photo))
      }
      if (preparationVersion === photoPreparationVersion.current) {
        setPhotos((current) => [...current, ...prepared])
      }
    } catch (error) {
      if (preparationVersion === photoPreparationVersion.current) {
        onNotify(
          error instanceof Error
            ? error.message
            : "Photos could not be prepared."
        )
      }
    } finally {
      if (preparationVersion === photoPreparationVersion.current) {
        setPreparingPhotos(false)
      }
    }
  }

  async function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preparingPhotos) {
      onNotify("Wait for photo preparation to finish before saving.")
      return
    }
    const imageUrls = form.imageUrls
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean)
    if (!imageUrls.length && !photos.length && !form.sourceSubmissionImageIds.length) {
      onNotify("Add at least one photo URL or upload a vehicle photo.")
      return
    }
    if (imageUrls.length + photos.length + form.sourceSubmissionImageIds.length > 10) {
      onNotify("Choose no more than 10 vehicle photos in total.")
      return
    }
    if (
      photos.some(
        (photo) => photo.size > 2 * 1024 * 1024 || photo.type !== "image/jpeg"
      )
    ) {
      onNotify("Prepared photos must be JPG files up to 2 MB each.")
      return
    }

    setSaving(true)
    const body = {
      ...form,
      year: Number(form.year),
      priceUgx: Number(form.priceUgx),
      mileageKm: form.mileageKm === "" ? null : Number(form.mileageKm),
      engineCapacityCc:
        form.engineCapacityCc === "" ? null : Number(form.engineCapacityCc),
      seatingCapacity:
        form.seatingCapacity === "" ? null : Number(form.seatingCapacity),
      imageUrls,
      ...(editingId ? { id: editingId } : {}),
    }

    try {
      const formData = new FormData()
      formData.set("listing", JSON.stringify(body))
      photos.forEach((photo) => formData.append("photos", photo))
      const response = await fetch("/api/admin/inventory", {
        method: editingId ? "PUT" : "POST",
        body: formData,
      })
      await readAdminResponse(response)
      onNotify(
        editingId ? "Vehicle listing updated." : "Vehicle added to inventory."
      )
      onCloseDrawer()
      onFormChange(emptyListingForm)
      setPhotos([])
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error ? error.message : "Listing could not be saved."
      )
    } finally {
      setSaving(false)
    }
  }

  async function patchListing(
    id: number,
    patch: {
      isPublished?: boolean
      isFeatured?: boolean
      availability?: string
    },
    successMessage: string
  ) {
    setBusyId(id)
    try {
      const response = await fetch(`/api/admin/inventory/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      await readAdminResponse(response)
      onNotify(successMessage)
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error ? error.message : "Listing could not be updated."
      )
    } finally {
      setBusyId(null)
    }
  }

  async function deleteListing(item: AdminInventoryItem) {
    if (
      !window.confirm(
        `Delete ${item.brand} ${item.model} (${item.year})? This cannot be undone.`
      )
    ) {
      return
    }
    setBusyId(item.id)
    try {
      const response = await fetch(`/api/admin/inventory/${item.id}`, {
        method: "DELETE",
      })
      await readAdminResponse(response)
      onNotify("Vehicle removed from inventory.")
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error ? error.message : "Listing could not be deleted."
      )
    } finally {
      setBusyId(null)
    }
  }

  const previewUrls = form.imageUrls
    .split(/\r?\n/)
    .map((u) => u.trim())
    .filter(
      (u) => u.startsWith("https://") || u.startsWith("/api/listing-images/")
    )
  const sourceSubmission = submissions.find(
    (submission) => submission.id === form.sourceSubmissionId
  )
  const canPublishSource = Boolean(
    canApproveSellerListings &&
      sourceSubmission &&
      ["listing_in_progress", "listed"].includes(sourceSubmission.status) &&
      sourceSubmission.verification_checklist.logbook &&
      sourceSubmission.verification_checklist.seller_authority &&
      sourceSubmission.verification_checklist.physical_inspection
  )

  function toggleSourcePhoto(imageId: number, selected: boolean) {
    const imageIds = selected
      ? [...form.sourceSubmissionImageIds, imageId]
      : form.sourceSubmissionImageIds.filter((id) => id !== imageId)
    updateField("sourceSubmissionImageIds", imageIds)
  }

  const filterTabs: Array<{ id: typeof statusFilter; label: string }> = [
    { id: "all", label: `All (${inventory.length})` },
    {
      id: "published",
      label: `Published (${inventory.filter((i) => i.is_published).length})`,
    },
    {
      id: "draft",
      label: `Drafts (${inventory.filter((i) => !i.is_published).length})`,
    },
    {
      id: "featured",
      label: `Featured (${inventory.filter((i) => i.is_featured).length})`,
    },
    { id: "available", label: "Available" },
    { id: "reserved", label: "Reserved" },
    { id: "sold", label: "Sold" },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e5dce8] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative max-w-md min-w-[240px] flex-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#824882]"
            />
            <input
              type="search"
              value={localQuery}
              onChange={(event) => setLocalQuery(event.currentTarget.value)}
              placeholder="Filter by make, model, year, district…"
              className="min-h-10 w-full rounded-full border border-[#ded5e1] bg-[#fbf9fc] pr-4 pl-10 text-sm text-[#171219] outline-none focus:border-[#9e579e] focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={onOpenNew}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#824882] px-5 text-xs font-bold text-white transition hover:bg-[#6f3a70]"
          >
            <Plus size={15} aria-hidden="true" />
            Add vehicle
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-8 rounded-full px-3.5 text-xs font-bold transition ${
                  active
                    ? "bg-[#171219] text-white"
                    : "border border-[#e2d9e5] bg-[#fbf9fc] text-[#625b67] hover:border-[#c98bc9] hover:text-[#171219]"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#e5dce8] bg-white p-6 text-sm text-[#716977]">
          <LoaderCircle size={16} className="animate-spin text-[#824882]" />
          Loading vehicle inventory…
        </div>
      ) : filteredInventory.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8ccdc] bg-white p-8 text-center">
          <p className="font-serif text-2xl text-[#171219]">
            No matching vehicles
          </p>
          <p className="mt-2 text-sm text-[#716977]">
            Try clearing your search filter or add a new vehicle to the
            showroom.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredInventory.map((item) => {
            const isBusy = busyId === item.id
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e5dce8] bg-white p-4 transition hover:border-[#c98bc9] lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-[#f1ebf3]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={`${item.brand} ${item.model}`}
                        className="size-full object-contain"
                      />
                    ) : (
                      <div className="grid size-full place-items-center text-xs text-[#716977]">
                        No photo
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-serif text-xl text-[#171219]">
                        {item.brand} {item.model}
                        {item.trim ? ` ${item.trim}` : ""}
                      </h3>
                      <span className="rounded-full bg-[#f6f3f7] px-2.5 py-0.5 text-[11px] font-bold text-[#625b67] tabular-nums">
                        {item.year}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${availabilityBadgeClass(item.availability)}`}
                      >
                        {item.availability}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.is_published
                            ? "bg-[#f4eaf4] text-[#6f3a70]"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {item.is_published ? "Published" : "Draft"}
                      </span>
                      {item.is_featured === 1 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#171219] px-2.5 py-0.5 text-[11px] font-bold text-[#dbaedb]">
                          <Star size={10} className="fill-current" /> Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-[#171219] tabular-nums">
                      {formatUGX(item.price_ugx)}
                      <span className="ml-2 text-xs font-normal text-[#716977]">
                        · {item.category_name} ·{" "}
                        {item.location ?? "Location unset"}
                        {item.mileage_km !== null
                          ? ` · ${item.mileage_km.toLocaleString("en-UG")} km`
                          : ""}
                        {item.favorite_count > 0
                          ? ` · ${item.favorite_count} saved`
                          : ""}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Availability for ${item.brand} ${item.model}`}
                    disabled={isBusy}
                    value={item.availability}
                    onChange={(event) =>
                      void patchListing(
                        item.id,
                        { availability: event.currentTarget.value },
                        `Marked as ${event.currentTarget.value}.`
                      )
                    }
                    className="min-h-9 rounded-full border border-[#ded5e1] bg-[#fbf9fc] px-3 text-xs font-bold text-[#171219] outline-none focus:border-[#9e579e]"
                  >
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>

                  <button
                    type="button"
                    disabled={
                      isBusy ||
                      (!item.is_published &&
                        Boolean(item.source_submission_id) &&
                        !canApproveSellerListings)
                    }
                    onClick={() =>
                      void patchListing(
                        item.id,
                        { isPublished: !item.is_published },
                        item.is_published
                          ? "Listing moved to draft."
                          : "Listing published."
                      )
                    }
                    className={`min-h-9 rounded-full px-3.5 text-xs font-bold transition ${
                      item.is_published
                        ? "border border-[#ded5e1] bg-white text-[#625b67] hover:border-[#171219] hover:text-[#171219]"
                        : "bg-[#824882] text-white hover:bg-[#6f3a70]"
                    }`}
                  >
                    {item.is_published ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    title={
                      item.is_featured
                        ? "Remove from featured"
                        : "Feature on homepage"
                    }
                    onClick={() =>
                      void patchListing(
                        item.id,
                        { isFeatured: !item.is_featured },
                        item.is_featured
                          ? "Removed from homepage featured."
                          : "Featured on homepage."
                      )
                    }
                    className={`grid size-9 place-items-center rounded-full border transition ${
                      item.is_featured
                        ? "border-[#c98bc9] bg-[#f4eaf4] text-[#6f3a70]"
                        : "border-[#ded5e1] bg-white text-[#716977] hover:border-[#c98bc9]"
                    }`}
                  >
                    <Star
                      size={14}
                      className={item.is_featured ? "fill-current" : ""}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEdit(item)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#ded5e1] bg-white px-3.5 text-xs font-bold text-[#171219] transition hover:border-[#824882]"
                  >
                    <Pencil size={13} aria-hidden="true" />
                    Edit
                  </button>

                  {item.is_published === 1 &&
                    item.availability === "available" && (
                      <Link
                        href={`/vehicle/${item.id}`}
                        target="_blank"
                        title="View public listing"
                        className="grid size-9 place-items-center rounded-full border border-[#ded5e1] bg-white text-[#716977] transition hover:border-[#824882] hover:text-[#171219]"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                      </Link>
                    )}

                  <button
                    type="button"
                    disabled={isBusy}
                    title="Delete listing"
                    onClick={() => void deleteListing(item)}
                    className="grid size-9 place-items-center rounded-full border border-[#ded5e1] bg-white text-[#716977] transition hover:border-rose-300 hover:text-rose-700"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#171219]/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={
            editingId ? "Edit vehicle listing" : "Add vehicle listing"
          }
        >
          <div className="flex h-full w-full max-w-2xl flex-col bg-[#f7f4f8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5dce8] bg-white px-6 py-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#824882] uppercase">
                  {editingId
                    ? `Editing vehicle #${editingId}`
                    : "New showroom vehicle"}
                </p>
                <h2 className="font-serif text-2xl text-[#171219]">
                  {editingId
                    ? "Update listing details"
                    : "Add vehicle to inventory"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close editor"
                disabled={preparingPhotos}
                className="grid size-10 place-items-center rounded-full border border-[#e5dce8] text-[#625b67] transition hover:border-[#171219] hover:text-[#171219]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={submitListing}
              className="flex-1 space-y-6 overflow-y-auto p-6"
            >
              <div className="rounded-2xl border border-[#e5dce8] bg-white p-5">
                <h3 className="text-xs font-bold tracking-[0.14em] text-[#824882] uppercase">
                  Identity &amp; pricing
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-bold text-[#625b67]">
                    Make *
                    <select
                      required
                      value={form.brand}
                      onChange={(event) =>
                        updateField("brand", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Select make</option>
                      {catalog.brands.map((brand) => (
                        <option key={brand}>{brand}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Model *
                    <input
                      required
                      maxLength={100}
                      value={form.model}
                      onChange={(event) =>
                        updateField("model", event.currentTarget.value)
                      }
                      className={fieldClass}
                    />
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Trim / Grade
                    <input
                      maxLength={100}
                      placeholder="e.g. TX-L, Hybrid, S-Line"
                      value={form.trim}
                      onChange={(event) =>
                        updateField("trim", event.currentTarget.value)
                      }
                      className={fieldClass}
                    />
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Body type *
                    <select
                      required
                      value={form.category}
                      onChange={(event) =>
                        updateField("category", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Select body type</option>
                      {catalog.categories.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Year *
                    <input
                      required
                      type="number"
                      min="1886"
                      max={new Date().getFullYear() + 1}
                      value={form.year}
                      onChange={(event) =>
                        updateField("year", event.currentTarget.value)
                      }
                      className={fieldClass}
                    />
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Asking Price (UGX) *
                    <input
                      required
                      type="number"
                      min="0"
                      step="1000"
                      value={form.priceUgx}
                      onChange={(event) =>
                        updateField("priceUgx", event.currentTarget.value)
                      }
                      className={fieldClass}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5dce8] bg-white p-5">
                <h3 className="text-xs font-bold tracking-[0.14em] text-[#824882] uppercase">
                  Specifications &amp; location
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <label className="text-xs font-bold text-[#625b67]">
                    Mileage (km)
                    <input
                      type="number"
                      min="0"
                      value={form.mileageKm}
                      onChange={(event) =>
                        updateField("mileageKm", event.currentTarget.value)
                      }
                      className={fieldClass}
                    />
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Engine (cc)
                    <input
                      type="number"
                      min="1"
                      max="20000"
                      placeholder="e.g. 2700"
                      value={form.engineCapacityCc}
                      onChange={(event) =>
                        updateField(
                          "engineCapacityCc",
                          event.currentTarget.value
                        )
                      }
                      className={fieldClass}
                    />
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Seats
                    <input
                      type="number"
                      min="1"
                      max="100"
                      placeholder="e.g. 5"
                      value={form.seatingCapacity}
                      onChange={(event) =>
                        updateField(
                          "seatingCapacity",
                          event.currentTarget.value
                        )
                      }
                      className={fieldClass}
                    />
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Fuel
                    <select
                      value={form.fuel}
                      onChange={(event) =>
                        updateField("fuel", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Not specified</option>
                      {catalog.fuels.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Transmission
                    <select
                      value={form.transmission}
                      onChange={(event) =>
                        updateField("transmission", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Not specified</option>
                      {catalog.transmissions.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Drivetrain
                    <select
                      value={form.drivetrain}
                      onChange={(event) =>
                        updateField("drivetrain", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Not specified</option>
                      {catalog.drivetrains.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Condition
                    <select
                      value={form.condition}
                      onChange={(event) =>
                        updateField("condition", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Not specified</option>
                      {catalog.conditions.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Viewing district
                    <select
                      value={form.location}
                      onChange={(event) =>
                        updateField("location", event.currentTarget.value)
                      }
                      className={fieldClass}
                    >
                      <option value="">Not specified</option>
                      {catalog.locations.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[#625b67]">
                    Exterior colour
                    <input
                      maxLength={60}
                      placeholder="e.g. Pearl White"
                      value={form.exteriorColor}
                      onChange={(event) =>
                        updateField("exteriorColor", event.currentTarget.value)
                      }
                      className={fieldClass}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5dce8] bg-white p-5">
                <h3 className="text-xs font-bold tracking-[0.14em] text-[#824882] uppercase">
                  Photos &amp; description
                </h3>
                {sourceSubmission && (
                  <div className="mt-4 rounded-xl border border-[#e5dce8] bg-[#fbf9fc] p-3">
                    <p className="text-xs font-bold text-[#171219]">
                      Seller-submitted photos
                    </p>
                    {sourceSubmission.photo_use_consent ? (
                      <>
                        <p className="mt-1 text-xs leading-5 text-[#625b67]">
                          {editingId === null
                            ? "The seller consented to public use. Select only photos suitable for the listing; unselected originals stay private."
                            : "The seller originals remain private. Selected copies already attached to this listing appear in the preview below; add staff-uploaded photos if you need replacements."}
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {sourceSubmission.images.map((image, index) => {
                            const selected = form.sourceSubmissionImageIds.includes(image.id)
                            const imageUrl = `/api/seller-submissions/${encodeURIComponent(sourceSubmission.id)}/images/${image.id}`
                            return (
                              <label
                                key={image.id}
                                className={`overflow-hidden rounded-lg border bg-white ${selected ? "border-[#824882] ring-2 ring-[#c98bc9]/40" : "border-[#e5dce8]"}`}
                              >
                                <img
                                  src={imageUrl}
                                  alt={`Seller-submitted photo ${index + 1}`}
                                  className="aspect-[4/3] w-full object-cover"
                                />
                                <span className="flex items-center gap-2 p-2 text-[11px] font-semibold text-[#625b67]">
                                  <input
                                    type="checkbox"
                                    checked={selected}
                                    disabled={saving || editingId !== null}
                                    onChange={(event) =>
                                      toggleSourcePhoto(image.id, event.currentTarget.checked)
                                    }
                                    className="size-4 accent-[#824882]"
                                  />
                                  Use in listing
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </>
                    ) : (
                      <p className="mt-1 text-xs leading-5 text-[#625b67]">
                        No public-photo consent was given. These originals remain
                        private; add separate photos you have permission to publish.
                      </p>
                    )}
                  </div>
                )}
                <label className="mt-4 block text-xs font-bold text-[#625b67]">
                  Photo URLs (optional, one HTTPS URL per line)
                  <textarea
                    rows={3}
                    value={form.imageUrls}
                    onChange={(event) =>
                      updateField("imageUrls", event.currentTarget.value)
                    }
                    placeholder="https://images.unsplash.com/..."
                    className={`${fieldClass} py-3`}
                  />
                </label>
                <label className="mt-4 block text-xs font-bold text-[#625b67]">
                  Upload vehicle photos
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    multiple
                    disabled={saving || preparingPhotos}
                    onChange={(event) => {
                      const selected = Array.from(
                        event.currentTarget.files ?? []
                      )
                      void addListingPhotos(selected)
                      event.currentTarget.value = ""
                    }}
                    className={`${fieldClass} p-2 file:mr-3 file:min-h-8 file:rounded-full file:border-0 file:bg-[#f4eaf4] file:px-3 file:text-xs file:font-bold file:text-[#6f3a70]`}
                  />
                </label>
                <p className="mt-2 text-xs leading-5 text-[#716977]">
                  Up to 10 photos total. JPG, PNG, WebP or HEIC originals up to
                  24 MB are resized and recompressed before upload. The first
                  saved photo is the cover; use a full-car front three-quarter
                  view.
                </p>
                {preparingPhotos && (
                  <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#6f3a70]">
                    <LoaderCircle size={14} className="animate-spin" />
                    Preparing photos…
                  </p>
                )}
                {photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.map((photo, index) => (
                      <div
                        key={`${photo.name}-${photo.lastModified}-${index}`}
                        className="overflow-hidden rounded-xl border border-[#e5dce8] bg-[#f6f3f7]"
                      >
                        {photoPreviews[index] && (
                          <img
                            src={photoPreviews[index]}
                            alt={`Listing photo ${index + 1}`}
                            className="aspect-[4/3] w-full bg-[#ece7ed] object-contain"
                          />
                        )}
                        <div className="flex items-center justify-between gap-2 p-2">
                          <span className="min-w-0 truncate text-[10px]">
                            {photo.name} ·{" "}
                            {(photo.size / 1024 / 1024).toFixed(1)} MB
                          </span>
                          <button
                            type="button"
                            disabled={saving || preparingPhotos}
                            onClick={() =>
                              setPhotos((current) =>
                                current.filter(
                                  (_, photoIndex) => photoIndex !== index
                                )
                              )
                            }
                            aria-label={`Remove ${photo.name}`}
                            className="grid size-8 shrink-0 place-items-center rounded-full text-[#716977] hover:bg-white"
                          >
                            <X size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {previewUrls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {previewUrls.slice(0, 6).map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative size-16 overflow-hidden rounded-lg border border-[#e5dce8] bg-[#f6f3f7]"
                      >
                        <img
                          src={url}
                          alt=""
                          className="size-full object-contain"
                        />
                      </div>
                    ))}
                  </div>
                )}
                <label className="mt-4 block text-xs font-bold text-[#625b67]">
                  Description
                  <textarea
                    rows={4}
                    maxLength={5000}
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.currentTarget.value)
                    }
                    className={`${fieldClass} py-3`}
                  />
                </label>
              </div>

              <div className="rounded-2xl border border-[#e5dce8] bg-white p-5">
                <h3 className="text-xs font-bold tracking-[0.14em] text-[#824882] uppercase">
                  Visibility &amp; status
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <label className="text-xs font-bold text-[#625b67]">
                    Availability
                    <select
                      value={form.availability}
                      onChange={(event) =>
                        updateField(
                          "availability",
                          event.currentTarget
                            .value as ListingFormState["availability"]
                        )
                      }
                      className={fieldClass}
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2.5 pt-6 text-sm font-semibold text-[#171219]">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      disabled={Boolean(form.sourceSubmissionId) && !canPublishSource}
                      onChange={(event) =>
                        updateField("isPublished", event.currentTarget.checked)
                      }
                      className="size-4 accent-[#824882]"
                    />
                    Publish on site
                  </label>
                  <label className="flex items-center gap-2.5 pt-6 text-sm font-semibold text-[#171219]">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(event) =>
                        updateField("isFeatured", event.currentTarget.checked)
                      }
                      className="size-4 accent-[#824882]"
                    />
                    Feature on homepage
                  </label>
                </div>
                {form.sourceSubmissionId && !canPublishSource && (
                  <p className="mt-3 text-xs leading-5 text-[#716977]">
                    Seller-submitted vehicles can be published only by an
                    administrator after seller acceptance and verification of
                    the logbook, seller authority and physical inspection.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e5dce8] pt-4">
                <button
                  type="button"
                  onClick={onCloseDrawer}
                  disabled={preparingPhotos}
                  className="min-h-11 rounded-full border border-[#d4cad7] bg-white px-5 text-sm font-bold text-[#171219]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || preparingPhotos}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#824882] px-6 text-sm font-bold text-white transition hover:bg-[#6f3a70] disabled:opacity-60"
                >
                  {preparingPhotos ? (
                    <>
                      <LoaderCircle size={15} className="animate-spin" />{" "}
                      Preparing photos…
                    </>
                  ) : saving ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  {editingId ? "Save changes" : "Create listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

"use client"

import { useMemo, useState } from "react"
import {
  CarFront,
  Image as ImageIcon,
  LoaderCircle,
  Mail,
  MessageCircle,
  Phone,
  Save,
  X,
} from "lucide-react"
import { formatUGX } from "@/components/dealership-data"
import { whatsappHref } from "@/lib/contact"
import {
  normalizeWhatsappDigits,
  workflowBadgeClass,
  type AdminSubmission,
  type AdminSubmissionStatus,
  type SubmissionVerification,
} from "./admin-types"
import { readAdminResponse } from "./admin-response"

const STATUS_OPTIONS: Array<{
  value: AdminSubmissionStatus
  label: string
}> = [
  { value: "pending_review", label: "Pending review" },
  { value: "contacted", label: "Contacted" },
  { value: "offer_sent", label: "Offer sent" },
  { value: "seller_accepted", label: "Seller accepted" },
  { value: "seller_declined", label: "Seller declined" },
  { value: "listing_in_progress", label: "Preparing listing" },
  { value: "listed", label: "Listed" },
  { value: "declined", label: "Declined" },
]

const VERIFICATION_ITEMS: Array<[keyof SubmissionVerification, string]> = [
  ["logbook", "Logbook / registration verified"],
  ["seller_authority", "Seller authority confirmed"],
  ["identity", "Seller identity checked"],
  ["physical_inspection", "Physical inspection completed"],
  ["service_history", "Service history reviewed"],
  ["finance_clearance", "Finance / lien status checked"],
]

const STAFF_TRANSITIONS: Record<AdminSubmissionStatus, AdminSubmissionStatus[]> = {
  pending_review: ["contacted", "offer_sent", "declined"],
  contacted: ["pending_review", "offer_sent", "declined"],
  offer_sent: ["declined"],
  seller_accepted: ["declined"],
  seller_declined: [],
  listing_in_progress: ["declined"],
  listed: [],
  declined: [],
}

type ReviewDraft = {
  assignedTo: string
  offerPriceUgx: string
  internalNotes: string
  sellerMessage: string
  verificationChecklist: SubmissionVerification
}

const emptyVerification: SubmissionVerification = {
  logbook: false,
  seller_authority: false,
  identity: false,
  physical_inspection: false,
  service_history: false,
  finance_clearance: false,
}

export function AdminSubmissions({
  submissions,
  loading,
  globalQuery,
  currentUserEmail,
  onConvertToListing,
  onRefresh,
  onNotify,
}: {
  submissions: AdminSubmission[]
  loading: boolean
  globalQuery: string
  currentUserEmail: string
  onConvertToListing: (submission: AdminSubmission) => void
  onRefresh: () => Promise<void>
  onNotify: (message: string) => void
}) {
  const [statusFilter, setStatusFilter] = useState<
    "all" | AdminSubmission["status"]
  >("all")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, ReviewDraft>>({})

  const filtered = useMemo(() => {
    const query = globalQuery.trim().toLowerCase()
    return submissions.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (!query) return true
      return [
        item.make,
        item.model,
        String(item.year),
        item.full_name,
        item.contact_email,
        item.contact_phone,
        item.desired_vehicle ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    })
  }, [submissions, statusFilter, globalQuery])

  function getReviewDraft(submission: AdminSubmission): ReviewDraft {
    return reviewDrafts[submission.id] ?? {
      assignedTo: submission.assigned_to ?? currentUserEmail,
      offerPriceUgx: submission.offer_price_ugx?.toString() ?? "",
      internalNotes: submission.internal_notes ?? "",
      sellerMessage: submission.seller_message ?? "",
      verificationChecklist: {
        ...emptyVerification,
        ...submission.verification_checklist,
      },
    }
  }

  function updateReviewDraft(submission: AdminSubmission, changes: Partial<ReviewDraft>) {
    setReviewDrafts((current) => ({
      ...current,
      [submission.id]: {
        ...(current[submission.id] ?? {
          assignedTo: submission.assigned_to ?? currentUserEmail,
          offerPriceUgx: submission.offer_price_ugx?.toString() ?? "",
          internalNotes: submission.internal_notes ?? "",
          sellerMessage: submission.seller_message ?? "",
          verificationChecklist: {
            ...emptyVerification,
            ...submission.verification_checklist,
          },
        }),
        ...changes,
      },
    }))
  }

  async function saveReview(
    submission: AdminSubmission,
    status: AdminSubmissionStatus = submission.status,
    successMessage = "Appraisal and verification details saved."
  ) {
    const draft = getReviewDraft(submission)
    setBusyId(submission.id)
    try {
      const response = await fetch(
        `/api/admin/submissions/${encodeURIComponent(submission.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            assignedTo: draft.assignedTo,
            offerPriceUgx: draft.offerPriceUgx === "" ? null : Number(draft.offerPriceUgx),
            internalNotes: draft.internalNotes,
            sellerMessage: draft.sellerMessage,
            verificationChecklist: draft.verificationChecklist,
          }),
        }
      )
      await readAdminResponse(response)
      onNotify(successMessage)
      setReviewDrafts((current) => {
        const next = { ...current }
        delete next[submission.id]
        return next
      })
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error ? error.message : "Appraisal update could not be saved."
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#e5dce8] bg-white p-4">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`min-h-9 rounded-full px-4 text-xs font-bold transition ${
            statusFilter === "all"
              ? "bg-[#171219] text-white"
              : "border border-[#e2d9e5] bg-[#fbf9fc] text-[#625b67] hover:border-[#c98bc9]"
          }`}
        >
          All ({submissions.length})
        </button>
        {STATUS_OPTIONS.map((option) => {
          const count = submissions.filter(
            (item) => item.status === option.value
          ).length
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatusFilter(option.value)}
              className={`min-h-9 rounded-full px-4 text-xs font-bold transition ${
                statusFilter === option.value
                  ? "bg-[#171219] text-white"
                  : "border border-[#e2d9e5] bg-[#fbf9fc] text-[#625b67] hover:border-[#c98bc9]"
              }`}
            >
              {option.label} ({count})
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#e5dce8] bg-white p-6 text-sm text-[#716977]">
          <LoaderCircle size={16} className="animate-spin text-[#824882]" />
          Loading sell and trade submissions…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8ccdc] bg-white p-8 text-center">
          <p className="font-serif text-2xl text-[#171219]">
            No sell or trade requests here
          </p>
          <p className="mt-2 text-sm text-[#716977]">
            Seller submissions from the website will appear here for appraisal
            and follow-up.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((submission) => {
            const review = getReviewDraft(submission)
            const allowedTransitions = STAFF_TRANSITIONS[submission.status]
            const canApproveOffer =
              (submission.status === "pending_review" ||
                submission.status === "contacted") &&
              Number.isSafeInteger(Number(review.offerPriceUgx)) &&
              Number(review.offerPriceUgx) > 0 &&
              review.verificationChecklist.logbook &&
              review.verificationChecklist.seller_authority
            const canDecline =
              allowedTransitions.includes("declined") &&
              Boolean(review.sellerMessage.trim()) &&
              review.sellerMessage.trim() !==
                (submission.seller_message ?? "").trim()
            const canCreateDraft =
              submission.status === "seller_accepted" ||
              (submission.status === "listing_in_progress" &&
                submission.linked_listing_id === null)
            const waDigits = normalizeWhatsappDigits(
              submission.whatsapp_phone || submission.contact_phone
            )
            const waMessage = `Hello ${submission.full_name}, we received your ${submission.intent} request for your ${submission.year} ${submission.make} ${submission.model} at Orchid Motors.`
            const details = (
              [
                ["Body type", submission.vehicle_details.bodyType],
                ["Condition", submission.vehicle_details.condition],
                ["Fuel", submission.vehicle_details.fuel],
                ["Transmission", submission.vehicle_details.transmission],
                ["Drivetrain", submission.vehicle_details.drivetrain],
                ["Colour", submission.vehicle_details.exteriorColor],
                ["Viewing location", submission.vehicle_details.location],
                ["Registration", submission.vehicle_details.registrationStatus],
                ["Service history", submission.vehicle_details.serviceHistory],
                ["Accident/damage", submission.vehicle_details.accidentHistory],
                ["Finance", submission.vehicle_details.financeStatus],
                [
                  "Sale authority",
                  submission.vehicle_details.sellerAuthorized
                    ? "Owner or authorized seller confirmed"
                    : "",
                ],
              ] as Array<[string, string]>
            ).filter(([, value]) => Boolean(value))

            return (
              <article
                key={submission.id}
                className="rounded-2xl border border-[#e5dce8] bg-white p-5 transition hover:border-[#c98bc9]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl text-[#171219]">
                        {submission.make} {submission.model} · {submission.year}
                      </h3>
                      <span className="rounded-full bg-[#171219] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.12em] text-[#dbaedb] uppercase">
                        {submission.intent === "trade"
                          ? "Part exchange"
                          : "Sell car"}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${workflowBadgeClass(submission.status)}`}
                      >
                        {STATUS_OPTIONS.find(
                          (o) => o.value === submission.status
                        )?.label ?? submission.status}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#625b67]">
                      <span>
                        <strong>Owner:</strong> {submission.full_name}
                      </span>
                      {submission.asking_price_ugx !== null && (
                        <span className="tabular-nums">
                          <strong>Asking:</strong>{" "}
                          {formatUGX(submission.asking_price_ugx)}
                        </span>
                      )}
                      {submission.mileage_km !== null && (
                        <span className="tabular-nums">
                          <strong>Mileage:</strong>{" "}
                          {submission.mileage_km.toLocaleString("en-UG")} km
                        </span>
                      )}
                      <span>
                        <strong>Submitted:</strong>{" "}
                        {new Date(submission.created_at).toLocaleDateString(
                          "en-UG"
                        )}
                      </span>
                    </div>

                    <p className="mt-3 rounded-xl bg-[#fbf9fc] p-3 text-sm leading-6 text-[#453d49]">
                      {submission.condition_notes}
                    </p>

                    {details.length > 0 && (
                      <div className="mt-3 rounded-xl border border-[#eee7f0] bg-white p-3">
                        <p className="mb-2 text-[10px] font-bold tracking-[0.12em] text-[#824882] uppercase">
                          Seller-reported details · verify before publishing
                        </p>
                        <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                          {details.map(([label, value]) => (
                            <div key={label}>
                              <dt className="text-[10px] font-semibold tracking-wide text-[#716977] uppercase">
                                {label}
                              </dt>
                              <dd className="text-xs font-medium text-[#453d49]">
                                {value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    {submission.desired_vehicle && (
                      <p className="mt-2 text-xs font-semibold text-[#6f3a70]">
                        Interested in trading toward:{" "}
                        {submission.desired_vehicle}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${submission.contact_email}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#e2d9e5] px-3 text-xs font-semibold text-[#171219] hover:border-[#824882]"
                      >
                        <Mail size={13} className="text-[#824882]" />
                        {submission.contact_email}
                      </a>
                      <a
                        href={`tel:${submission.contact_phone}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#e2d9e5] px-3 text-xs font-semibold text-[#171219] hover:border-[#824882]"
                      >
                        <Phone size={13} className="text-[#824882]" />
                        {submission.contact_phone}
                      </a>
                      {waDigits && (
                        <a
                          href={whatsappHref(waMessage, waDigits)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#f4eaf4] px-3 text-xs font-bold text-[#6f3a70] hover:bg-[#ead8eb]"
                        >
                          <MessageCircle size={13} />
                          WhatsApp owner
                        </a>
                      )}
                    </div>

                    <div className="mt-4 rounded-xl border border-[#eee7f0] bg-[#fbf9fc] p-4">
                      <p className="text-[10px] font-bold tracking-[0.12em] text-[#824882] uppercase">
                        Appraisal, offer &amp; verification
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="text-[11px] font-bold text-[#625b67]">
                          Assigned staff email
                          <input
                            type="email"
                            maxLength={254}
                            value={review.assignedTo}
                            onChange={(event) =>
                              updateReviewDraft(submission, { assignedTo: event.currentTarget.value })
                            }
                            className="mt-1 block min-h-10 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-xs text-[#171219]"
                          />
                        </label>
                        <label className="text-[11px] font-bold text-[#625b67]">
                          Offer amount (UGX)
                          <input
                            type="number"
                            min={0}
                            step={10000}
                            value={review.offerPriceUgx}
                            onChange={(event) =>
                              updateReviewDraft(submission, { offerPriceUgx: event.currentTarget.value })
                            }
                            className="mt-1 block min-h-10 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-xs tabular-nums text-[#171219]"
                          />
                        </label>
                        <label className="text-[11px] font-bold text-[#625b67]">
                          Message visible to seller
                          <textarea
                            maxLength={1000}
                            rows={2}
                            value={review.sellerMessage}
                            onChange={(event) =>
                              updateReviewDraft(submission, { sellerMessage: event.currentTarget.value })
                            }
                            className="mt-1 block w-full rounded-lg border border-[#ded5e1] bg-white px-3 py-2 text-xs text-[#171219]"
                            placeholder="Offer details, follow-up or reason for declining"
                          />
                        </label>
                        <label className="text-[11px] font-bold text-[#625b67] sm:col-span-2">
                          Internal appraisal notes (not shown to seller)
                          <textarea
                            maxLength={5000}
                            rows={3}
                            value={review.internalNotes}
                            onChange={(event) =>
                              updateReviewDraft(submission, { internalNotes: event.currentTarget.value })
                            }
                            className="mt-1 block w-full rounded-lg border border-[#ded5e1] bg-white px-3 py-2 text-xs text-[#171219]"
                            placeholder="Condition, valuation basis, outstanding documents and follow-up"
                          />
                        </label>
                      </div>
                      <fieldset className="mt-3">
                        <legend className="text-[11px] font-bold text-[#625b67]">
                          Verification checklist
                        </legend>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {VERIFICATION_ITEMS.map(([key, label]) => (
                            <label key={key} className="flex items-start gap-2 text-[11px] leading-4 text-[#625b67]">
                              <input
                                type="checkbox"
                                checked={review.verificationChecklist[key]}
                                onChange={(event) =>
                                  updateReviewDraft(submission, {
                                    verificationChecklist: {
                                      ...review.verificationChecklist,
                                      [key]: event.currentTarget.checked,
                                    },
                                  })
                                }
                                className="mt-0.5 size-4 shrink-0 accent-[#824882]"
                              />
                              {label}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[11px] text-[#716977]">
                          Public photo permission:{" "}
                          <strong>{submission.photo_use_consent ? "Granted" : "Not granted"}</strong>
                          {submission.linked_listing_id !== null &&
                            ` · Linked listing #${submission.linked_listing_id}`}
                        </p>
                        <button
                          type="button"
                          disabled={busyId === submission.id}
                          onClick={() => void saveReview(submission)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#171219] px-4 text-xs font-bold text-white disabled:opacity-60"
                        >
                          {busyId === submission.id ? (
                            <LoaderCircle size={13} className="animate-spin" />
                          ) : (
                            <Save size={13} />
                          )}
                          Save appraisal
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-[#e5dce8] pt-3">
                        {submission.status === "pending_review" && (
                          <button
                            type="button"
                            disabled={busyId === submission.id}
                            onClick={() =>
                              void saveReview(
                                submission,
                                "contacted",
                                "Submission marked as contacted."
                              )
                            }
                            className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#ded5e1] bg-white px-4 text-xs font-bold text-[#625b67] disabled:opacity-50"
                          >
                            Mark contacted
                          </button>
                        )}
                        {(submission.status === "pending_review" ||
                          submission.status === "contacted") && (
                          <button
                            type="button"
                            disabled={busyId === submission.id || !canApproveOffer}
                            onClick={() =>
                              void saveReview(
                                submission,
                                "offer_sent",
                                "Appraisal approved and offer sent to the seller."
                              )
                            }
                            className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#386b40] px-4 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Approve &amp; send offer
                          </button>
                        )}
                        {allowedTransitions.includes("declined") && (
                          <button
                            type="button"
                            disabled={busyId === submission.id || !canDecline}
                            onClick={() =>
                              void saveReview(
                                submission,
                                "declined",
                                "Submission declined and the seller was notified."
                              )
                            }
                            className="inline-flex min-h-10 items-center justify-center rounded-full border border-rose-300 bg-white px-4 text-xs font-bold text-rose-700 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Decline
                          </button>
                        )}
                      </div>
                      {(submission.status === "pending_review" ||
                        submission.status === "contacted") && (
                        <p className="mt-2 text-[10px] leading-4 text-[#716977]">
                          Approve requires a positive UGX offer and checked
                          logbook and seller-authority verification. Decline
                          requires a new seller-visible reason.
                        </p>
                      )}
                      {submission.events.length > 0 && (
                        <details className="mt-3 border-t border-[#e5dce8] pt-3">
                          <summary className="cursor-pointer text-[11px] font-bold text-[#6f3a70]">
                            Recent activity ({submission.events.length})
                          </summary>
                          <ul className="mt-2 space-y-1.5">
                            {submission.events.map((event, index) => (
                              <li key={`${event.created_at}-${index}`} className="text-[10px] text-[#716977]">
                                {new Date(event.created_at).toLocaleString("en-UG")} · {event.event_type.replaceAll("_", " ")} · {event.actor_email}
                                {event.from_status && event.to_status && ` · ${event.from_status} → ${event.to_status}`}
                                {event.notes && ` · ${event.notes}`}
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-stretch gap-2 sm:items-end">
                    <button
                      type="button"
                      disabled={!canCreateDraft}
                      onClick={() => onConvertToListing(submission)}
                      className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-[#171219] px-4 text-xs font-bold text-white transition hover:bg-[#6f3a70] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CarFront size={13} aria-hidden="true" />
                      Draft listing from this
                    </button>
                    {!canCreateDraft && (
                      <p className="max-w-40 text-right text-[10px] leading-4 text-[#716977]">
                        {submission.linked_listing_id !== null
                          ? `Already linked to listing #${submission.linked_listing_id}.`
                          : "A seller must accept the offer before a listing can be drafted."}
                      </p>
                    )}
                  </div>
                </div>

                {submission.images.length > 0 && (
                  <div className="mt-4 border-t border-[#eee7f0] pt-4">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-[#716977] uppercase">
                      <ImageIcon size={13} className="text-[#824882]" />
                      Private submitted photos ({submission.images.length})
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {submission.images.map((image, index) => {
                        const url = `/api/seller-submissions/${encodeURIComponent(submission.id)}/images/${image.id}`
                        return (
                          <button
                            key={image.id}
                            type="button"
                            onClick={() => setLightboxUrl(url)}
                            className="group relative size-20 overflow-hidden rounded-xl border border-[#e5dce8] bg-[#f6f3f7] transition hover:border-[#824882]"
                            title={`Inspect private photo ${index + 1}`}
                          >
                            <img
                              src={url}
                              alt={`${submission.make} ${submission.model} photo ${index + 1}`}
                              className="size-full object-cover transition group-hover:scale-105"
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171219]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Private vehicle photo preview"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#171219] p-2"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Close photo preview"
              className="absolute top-4 right-4 z-10 grid size-10 place-items-center rounded-full bg-[#171219]/80 text-white hover:bg-[#824882]"
            >
              <X size={18} />
            </button>
            <img
              src={lightboxUrl}
              alt="Submitted vehicle preview"
              className="max-h-[82vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}

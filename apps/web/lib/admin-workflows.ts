import "server-only"

import { NextResponse } from "next/server"
import sql from "@/lib/postgres"

export const submissionStatuses = new Set([
  "pending_review",
  "contacted",
  "offer_sent",
  "seller_accepted",
  "seller_declined",
  "listing_in_progress",
  "listed",
  "declined",
])
export const viewingStatuses = new Set(["requested", "confirmed", "completed", "cancelled"])

export async function listSubmissions() {
  const [submissions, images, events] = await Promise.all([
    sql`
      SELECT submission.id, submission.owner_id, submission.intent, submission.status,
        submission.full_name, submission.make, submission.model, submission.year, submission.mileage_km,
        submission.asking_price_ugx, submission.condition_notes, submission.vehicle_details,
        submission.desired_vehicle, submission.contact_email, submission.contact_phone,
        submission.whatsapp_phone, submission.photo_use_consent, submission.assigned_to,
        submission.offer_price_ugx, submission.internal_notes, submission.seller_message,
        submission.verification_checklist, submission.created_at, submission.updated_at,
        vehicle.id AS linked_listing_id
      FROM vehicle_submissions AS submission
      LEFT JOIN vehicles AS vehicle ON vehicle.source_submission_id = submission.id
      ORDER BY submission.created_at DESC
    `,
    sql`
      SELECT id, submission_id, content_type
      FROM vehicle_submission_images
      ORDER BY id
    `,
    sql`
      SELECT recent.submission_id, recent.event_type, recent.actor_email,
        recent.from_status, recent.to_status, recent.notes, recent.created_at
      FROM vehicle_submissions AS submission
      CROSS JOIN LATERAL (
        SELECT event.submission_id, event.event_type, event.actor_email,
          event.from_status, event.to_status, event.notes, event.created_at
        FROM vehicle_submission_events AS event
        WHERE event.submission_id = submission.id
        ORDER BY event.created_at DESC, event.id DESC
        LIMIT 10
      ) AS recent
      ORDER BY recent.created_at DESC
    `,
  ])

  return submissions.map((submission) => ({
    ...submission,
    images: images.filter((image) => image.submission_id === submission.id),
    events: events.filter((event) => event.submission_id === submission.id).slice(0, 10),
  }))
}

export type SubmissionUpdate = {
  status?: unknown
  assignedTo?: unknown
  offerPriceUgx?: unknown
  internalNotes?: unknown
  sellerMessage?: unknown
  verificationChecklist?: unknown
}

const verificationKeys = [
  "logbook",
  "seller_authority",
  "identity",
  "physical_inspection",
  "service_history",
  "finance_clearance",
] as const

const staffTransitions: Record<string, string[]> = {
  pending_review: ["contacted", "offer_sent", "declined"],
  contacted: ["pending_review", "offer_sent", "declined"],
  offer_sent: ["declined"],
  seller_accepted: ["declined"],
  seller_declined: [],
  listing_in_progress: ["declined"],
  listed: [],
  declined: [],
}

function isVerificationChecklist(value: unknown): value is Record<string, boolean> {
  return Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      verificationKeys.every((key) => typeof (value as Record<string, unknown>)[key] === "boolean")
  )
}

export async function updateSubmission(
  id: string,
  input: SubmissionUpdate,
  actorEmail: string
) {
  if (!id || id.length > 100) {
    return NextResponse.json({ error: "Vehicle request ID is invalid." }, { status: 400 })
  }
  const hasChanges = Object.keys(input).some((key) =>
    ["status", "assignedTo", "offerPriceUgx", "internalNotes", "sellerMessage", "verificationChecklist"].includes(key)
  )
  if (!hasChanges) {
    return NextResponse.json({ error: "No appraisal changes were provided." }, { status: 400 })
  }
  if (input.status !== undefined && (typeof input.status !== "string" || !submissionStatuses.has(input.status))) {
    return NextResponse.json({ error: "Choose a valid appraisal status." }, { status: 400 })
  }
  if (input.assignedTo !== undefined &&
      input.assignedTo !== null &&
      (typeof input.assignedTo !== "string" ||
        input.assignedTo.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.assignedTo.trim()))) {
    return NextResponse.json({ error: "Enter a valid staff assignment." }, { status: 400 })
  }
  if (input.offerPriceUgx !== undefined &&
      input.offerPriceUgx !== null &&
      (!Number.isSafeInteger(input.offerPriceUgx) || Number(input.offerPriceUgx) < 0)) {
    return NextResponse.json({ error: "Offer amount must be a non-negative UGX amount." }, { status: 400 })
  }
  if (input.internalNotes !== undefined &&
      (typeof input.internalNotes !== "string" || input.internalNotes.length > 5000)) {
    return NextResponse.json({ error: "Internal notes must be 5,000 characters or fewer." }, { status: 400 })
  }
  if (input.sellerMessage !== undefined &&
      (typeof input.sellerMessage !== "string" || input.sellerMessage.length > 1000)) {
    return NextResponse.json({ error: "Seller message must be 1,000 characters or fewer." }, { status: 400 })
  }
  if (input.verificationChecklist !== undefined && !isVerificationChecklist(input.verificationChecklist)) {
    return NextResponse.json({ error: "The vehicle verification checklist is invalid." }, { status: 400 })
  }

  const result = await sql.begin(async (transaction) => {
    const [current] = await transaction<{
      status: string
      assigned_to: string | null
      offer_price_ugx: number | null
      internal_notes: string
      seller_message: string
      verification_checklist: Record<string, boolean>
    }[]>`
      SELECT status, assigned_to, offer_price_ugx, internal_notes,
        seller_message, verification_checklist
      FROM vehicle_submissions WHERE id = ${id} FOR UPDATE
    `
    if (!current) return { error: "Vehicle request not found.", statusCode: 404 as const }

    const nextStatus = input.status === undefined ? current.status : input.status as string
    if (
      nextStatus !== current.status &&
      (!staffTransitions[current.status]?.includes(nextStatus) ||
        nextStatus === "seller_accepted" ||
        nextStatus === "seller_declined" ||
        nextStatus === "listing_in_progress" ||
        nextStatus === "listed")
    ) {
      return { error: "That appraisal status transition is not allowed.", statusCode: 409 as const }
    }

    const assignedTo = input.assignedTo === undefined
      ? current.assigned_to
      : typeof input.assignedTo === "string" && input.assignedTo.trim()
        ? input.assignedTo.trim()
        : null
    const offerPrice = input.offerPriceUgx === undefined
      ? current.offer_price_ugx
      : input.offerPriceUgx === null ? null : Number(input.offerPriceUgx)
    if (nextStatus === "offer_sent" && (!offerPrice || offerPrice <= 0)) {
      return { error: "Set a positive UGX offer before sending it to the seller.", statusCode: 400 as const }
    }

    const internalNotes = input.internalNotes === undefined
      ? current.internal_notes
      : input.internalNotes as string
    const sellerMessage = input.sellerMessage === undefined
      ? current.seller_message
      : input.sellerMessage as string
    if (
      nextStatus === "declined" &&
      nextStatus !== current.status &&
      (!sellerMessage.trim() || sellerMessage.trim() === current.seller_message.trim())
    ) {
      return { error: "Add a short seller-visible reason before declining the request.", statusCode: 400 as const }
    }
    const verification: Record<string, boolean> =
      input.verificationChecklist === undefined
        ? current.verification_checklist ?? {}
        : input.verificationChecklist as Record<string, boolean>
    if (
      nextStatus === "offer_sent" &&
      (!verification.logbook || !verification.seller_authority)
    ) {
      return {
        error: "Verify the logbook and seller authority before approving this appraisal.",
        statusCode: 409 as const,
      }
    }

    await transaction`
      UPDATE vehicle_submissions SET
        status = ${nextStatus},
        assigned_to = ${assignedTo},
        offer_price_ugx = ${offerPrice},
        internal_notes = ${internalNotes},
        seller_message = ${sellerMessage},
        verification_checklist = ${JSON.stringify(verification)}::jsonb,
        updated_at = CURRENT_TIMESTAMP::text
      WHERE id = ${id}
    `
    await transaction`
      INSERT INTO vehicle_submission_events (
        submission_id, actor_email, event_type, from_status, to_status, notes,
        metadata
      ) VALUES (
        ${id}, ${actorEmail},
        ${nextStatus !== current.status ? (nextStatus === "offer_sent" ? "offer_sent" : "status_changed") : "review_updated"},
        ${current.status}, ${nextStatus},
        ${internalNotes ? internalNotes.slice(-1000) : null},
        ${JSON.stringify({
          assignedToChanged: assignedTo !== current.assigned_to,
          offerChanged: offerPrice !== current.offer_price_ugx,
          sellerMessageChanged: sellerMessage !== current.seller_message,
        })}::jsonb
      )
    `
    return { updated: true }
  })

  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.statusCode })
  return NextResponse.json(result)
}

export async function respondToSubmissionOffer(
  id: string,
  ownerId: string,
  actorEmail: string,
  accepted: unknown
) {
  if (typeof accepted !== "boolean") {
    return NextResponse.json({ error: "Choose whether to accept the offer." }, { status: 400 })
  }
  const nextStatus = accepted ? "seller_accepted" : "seller_declined"
  const result = await sql.begin(async (transaction) => {
    const [updated] = await transaction<{ id: string; status: string }[]>`
      UPDATE vehicle_submissions
      SET status = ${nextStatus}, updated_at = CURRENT_TIMESTAMP::text
      WHERE id = ${id} AND owner_id = ${ownerId} AND status = 'offer_sent'
      RETURNING id
    `
    if (!updated) return false
    await transaction`
      INSERT INTO vehicle_submission_events (
        submission_id, actor_email, event_type, from_status, to_status, notes
      ) VALUES (
        ${id}, ${actorEmail}, 'seller_offer_response', 'offer_sent', ${nextStatus},
        ${accepted ? "Seller accepted the offer." : "Seller declined the offer."}
      )
    `
    return true
  })
  if (!result) {
    return NextResponse.json(
      { error: "This offer is no longer available for a response." },
      { status: 409 }
    )
  }
  return NextResponse.json({ updated: true, status: nextStatus })
}

export async function listViewingRequests() {
  return sql`
    SELECT request.id, request.vehicle_id, request.request_type, request.preferred_at,
      request.message, request.created_at, status.slug AS status,
      customer.name AS customer_name, customer.email AS customer_email,
      customer.phone AS customer_phone, brand.name AS brand,
      vehicle.model_name AS model, vehicle.year, vehicle.price_ugx
    FROM vehicle_viewing_requests AS request
    JOIN workflow_statuses AS status ON status.id = request.status_id AND status.scope = request.status_scope
    JOIN customers AS customer ON customer.id = request.customer_id
    JOIN vehicles AS vehicle ON vehicle.id = request.vehicle_id
    JOIN brands AS brand ON brand.id = vehicle.brand_id
    ORDER BY request.created_at DESC
  `
}

export async function updateViewingRequestStatus(id: number, statusSlug: unknown) {
  if (!Number.isSafeInteger(id) || typeof statusSlug !== "string" || !viewingStatuses.has(statusSlug)) {
    return NextResponse.json({ error: "Choose a valid viewing request and status." }, { status: 400 })
  }
  const [status] = await sql<{ id: number }[]>`
    SELECT id FROM workflow_statuses WHERE scope = 'viewing' AND slug = ${statusSlug}
  `
  if (!status) throw new Error("Missing the selected viewing workflow status.")
  const result = await sql`
    UPDATE vehicle_viewing_requests
    SET status_id = ${status.id}
    WHERE id = ${id} AND status_scope = 'viewing'
    RETURNING id
  `
  if (!result.length) return NextResponse.json({ error: "Viewing request not found." }, { status: 404 })
  return NextResponse.json({ updated: true })
}

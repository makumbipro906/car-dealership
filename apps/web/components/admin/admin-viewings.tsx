"use client"

import { useMemo, useState } from "react"
import {
  CalendarClock,
  Check,
  ExternalLink,
  LoaderCircle,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react"
import Link from "next/link"
import { formatUGX } from "@/components/dealership-data"
import { whatsappHref } from "@/lib/contact"
import {
  normalizeWhatsappDigits,
  workflowBadgeClass,
  type AdminViewingRequest,
} from "./admin-types"
import { readAdminResponse } from "./admin-response"

const STATUS_OPTIONS: Array<{
  value: AdminViewingRequest["status"]
  label: string
}> = [
  { value: "requested", label: "Requested" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]

export function AdminViewings({
  viewings,
  loading,
  globalQuery,
  onRefresh,
  onNotify,
}: {
  viewings: AdminViewingRequest[]
  loading: boolean
  globalQuery: string
  onRefresh: () => Promise<void>
  onNotify: (message: string) => void
}) {
  const [statusFilter, setStatusFilter] = useState<
    "all" | AdminViewingRequest["status"]
  >("all")
  const [busyId, setBusyId] = useState<number | null>(null)

  const filtered = useMemo(() => {
    const query = globalQuery.trim().toLowerCase()
    return viewings.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (!query) return true
      return [
        item.brand,
        item.model,
        String(item.year),
        item.customer_name,
        item.customer_email ?? "",
        item.customer_phone ?? "",
        item.message ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    })
  }, [viewings, statusFilter, globalQuery])

  async function updateStatus(
    id: number,
    status: AdminViewingRequest["status"]
  ) {
    setBusyId(id)
    try {
      const response = await fetch("/api/admin/viewing-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      })
      await readAdminResponse(response)
      onNotify(`Viewing request marked ${status}.`)
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error
          ? error.message
          : "Viewing request could not be updated."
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
          All ({viewings.length})
        </button>
        {STATUS_OPTIONS.map((option) => {
          const count = viewings.filter(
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
          Loading viewing and test drive requests…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8ccdc] bg-white p-8 text-center">
          <p className="font-serif text-2xl text-[#171219]">
            No viewing requests match
          </p>
          <p className="mt-2 text-sm text-[#716977]">
            Appointment requests submitted on vehicle pages appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((request) => {
            const waDigits = normalizeWhatsappDigits(request.customer_phone)
            const waMessage = `Hello ${request.customer_name}, regarding your ${request.request_type === "test_drive" ? "test drive" : "viewing"} request for the ${request.year} ${request.brand} ${request.model} at Orchid Motors.`

            return (
              <article
                key={request.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e5dce8] bg-white p-5 transition hover:border-[#c98bc9] lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/vehicle/${request.vehicle_id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 font-serif text-xl text-[#171219] hover:text-[#6f3a70]"
                    >
                      {request.brand} {request.model} · {request.year}
                      <ExternalLink size={13} aria-hidden="true" />
                    </Link>
                    <span className="rounded-full bg-[#171219] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.12em] text-[#dbaedb] uppercase">
                      {request.request_type === "test_drive"
                        ? "Test drive"
                        : "Viewing"}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${workflowBadgeClass(request.status)}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#625b67]">
                    <span>
                      <strong>Customer:</strong> {request.customer_name}
                    </span>
                    <span className="tabular-nums">
                      <strong>Listed price:</strong>{" "}
                      {formatUGX(request.price_ugx)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock size={12} className="text-[#824882]" />
                      <strong>Preferred:</strong>{" "}
                      {request.preferred_at
                        ? new Date(request.preferred_at).toLocaleString("en-UG")
                        : "Not specified"}
                    </span>
                  </div>

                  {request.message && (
                    <p className="mt-2.5 rounded-xl bg-[#fbf9fc] p-3 text-sm text-[#453d49]">
                      {request.message}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {request.customer_email && (
                      <a
                        href={`mailto:${request.customer_email}`}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#e2d9e5] px-3 text-xs font-semibold text-[#171219] hover:border-[#824882]"
                      >
                        <Mail size={12} className="text-[#824882]" />
                        {request.customer_email}
                      </a>
                    )}
                    {request.customer_phone && (
                      <a
                        href={`tel:${request.customer_phone}`}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#e2d9e5] px-3 text-xs font-semibold text-[#171219] hover:border-[#824882]"
                      >
                        <Phone size={12} className="text-[#824882]" />
                        {request.customer_phone}
                      </a>
                    )}
                    {waDigits && (
                      <a
                        href={whatsappHref(waMessage, waDigits)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[#f4eaf4] px-3 text-xs font-bold text-[#6f3a70] hover:bg-[#ead8eb]"
                      >
                        <MessageCircle size={12} />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {request.status === "requested" && (
                    <button
                      type="button"
                      disabled={busyId === request.id}
                      onClick={() => void updateStatus(request.id, "confirmed")}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#824882] px-4 text-xs font-bold text-white transition hover:bg-[#6f3a70] disabled:opacity-60"
                    >
                      <Check size={13} />
                      Confirm
                    </button>
                  )}
                  <select
                    aria-label={`Status for viewing #${request.id}`}
                    disabled={busyId === request.id}
                    value={request.status}
                    onChange={(event) =>
                      void updateStatus(
                        request.id,
                        event.currentTarget
                          .value as AdminViewingRequest["status"]
                      )
                    }
                    className="min-h-9 rounded-full border border-[#ded5e1] bg-white px-3 text-xs font-bold text-[#171219] outline-none focus:border-[#9e579e]"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

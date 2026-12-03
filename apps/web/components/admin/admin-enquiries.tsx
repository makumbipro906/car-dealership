"use client"

import {
  Bookmark,
  CarFront,
  Mail,
  MessageSquareText,
  Phone,
} from "lucide-react"
import { formatUGX } from "@/components/dealership-data"
import { workflowBadgeClass, type AdminEnquiriesData } from "./admin-types"

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-UG")
}

export function AdminEnquiries({
  data,
  loading,
  globalQuery,
}: {
  data: AdminEnquiriesData | null
  loading: boolean
  globalQuery: string
}) {
  const query = globalQuery.trim().toLowerCase()
  const enquiries = (data?.enquiries ?? []).filter((item) =>
    [
      item.customer_name,
      item.customer_email,
      item.customer_phone,
      item.inquiry_type,
      item.message,
      item.status,
      item.brand,
      item.model,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(query)
  )

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-[#e5dce8] bg-white p-6 text-sm text-[#716977]">
        Loading buyer enquiries…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5">
          <p className="text-xs font-bold tracking-[0.12em] text-[#716977] uppercase">
            Buyer enquiries
          </p>
          <p className="mt-2 font-serif text-3xl text-[#171219]">
            {data?.enquiries.length ?? 0}
          </p>
        </section>
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5">
          <p className="text-xs font-bold tracking-[0.12em] text-[#716977] uppercase">
            Saved searches
          </p>
          <p className="mt-2 font-serif text-3xl text-[#171219]">
            {data?.savedSearches.length ?? 0}
          </p>
        </section>
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5">
          <p className="text-xs font-bold tracking-[0.12em] text-[#716977] uppercase">
            Vehicle saves
          </p>
          <p className="mt-2 font-serif text-3xl text-[#171219]">
            {data?.topSaved.reduce(
              (total, item) => total + item.save_count,
              0
            ) ?? 0}
          </p>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e5dce8] bg-white">
        <div className="flex items-center gap-3 border-b border-[#eee7f0] p-5">
          <span className="grid size-10 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
            <MessageSquareText size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-serif text-2xl text-[#171219]">
              Customer enquiries
            </h2>
            <p className="text-xs text-[#716977]">
              Latest customer messages and vehicle interest.
            </p>
          </div>
        </div>
        <div className="divide-y divide-[#eee7f0]">
          {enquiries.length > 0 ? (
            enquiries.map((item) => (
              <article key={item.id} className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#171219]">
                      {item.customer_name}
                    </h3>
                    <p className="mt-1 text-xs text-[#716977]">
                      {item.inquiry_type || "General enquiry"} ·{" "}
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize ${workflowBadgeClass(item.status)}`}
                  >
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>
                {(item.brand || item.model) && (
                  <p className="flex items-center gap-2 text-sm font-semibold text-[#403746]">
                    <CarFront
                      size={15}
                      className="text-[#824882]"
                      aria-hidden="true"
                    />
                    {[item.brand, item.model, item.year]
                      .filter(Boolean)
                      .join(" ")}
                  </p>
                )}
                {item.message && (
                  <p className="rounded-xl bg-[#fbf9fc] p-3.5 text-sm leading-6 whitespace-pre-wrap text-[#625b67]">
                    {item.message}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-[#6f3a70]">
                  {item.customer_email && (
                    <a
                      className="inline-flex items-center gap-1.5 hover:underline"
                      href={`mailto:${item.customer_email}`}
                    >
                      <Mail size={13} aria-hidden="true" />{" "}
                      {item.customer_email}
                    </a>
                  )}
                  {item.customer_phone && (
                    <a
                      className="inline-flex items-center gap-1.5 hover:underline"
                      href={`tel:${item.customer_phone}`}
                    >
                      <Phone size={13} aria-hidden="true" />{" "}
                      {item.customer_phone}
                    </a>
                  )}
                </div>
              </article>
            ))
          ) : (
            <p className="p-6 text-sm text-[#716977]">
              {query
                ? "No enquiries match your search."
                : "No customer enquiries have been received yet."}
            </p>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <Bookmark size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-2xl text-[#171219]">
                Saved searches
              </h2>
              <p className="text-xs text-[#716977]">
                What customers are looking for.
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.savedSearches ?? []).length > 0 ? (
              data!.savedSearches.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#eee7f0] bg-[#fbf9fc] p-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-bold text-[#171219]">
                      {item.name}
                    </p>
                    <time className="shrink-0 text-[11px] text-[#716977]">
                      {formatDate(item.created_at)}
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-[#716977]">
                    {Object.entries(item.filters)
                      .map(([key, value]) => `${key}: ${value}`)
                      .join(" · ") || "No filters saved"}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#716977]">No saved searches yet.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <CarFront size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-2xl text-[#171219]">
                Most-saved vehicles
              </h2>
              <p className="text-xs text-[#716977]">
                Popular stock based on customer favorites.
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.topSaved ?? []).length > 0 ? (
              data!.topSaved.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#eee7f0] bg-[#fbf9fc] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#171219]">
                      {item.brand} {item.model} ({item.year})
                    </p>
                    <p className="mt-1 text-xs text-[#716977]">
                      {formatUGX(item.price_ugx)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#f4eaf4] px-3 py-1 text-xs font-bold text-[#6f3a70]">
                    {item.save_count} saves
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#716977]">
                No vehicle favorites yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

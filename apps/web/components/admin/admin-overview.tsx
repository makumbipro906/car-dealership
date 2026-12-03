"use client"

import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  CarFront,
  Heart,
  Layers3,
  Repeat,
  TrendingUp,
} from "lucide-react"
import Link from "next/link"
import { formatUGX } from "@/components/dealership-data"
import {
  workflowBadgeClass,
  type AdminOverviewData,
  type AdminSubmission,
  type AdminTab,
  type AdminViewingRequest,
} from "./admin-types"

function formatCompactUGX(amount: number) {
  if (amount >= 1_000_000_000) return `UGX ${(amount / 1_000_000_000).toFixed(2)}B`
  if (amount >= 1_000_000) return `UGX ${(amount / 1_000_000).toFixed(1)}M`
  return formatUGX(amount)
}

export function AdminOverview({
  overview,
  submissions,
  viewings,
  onNavigate,
}: {
  overview: AdminOverviewData | null
  submissions: AdminSubmission[]
  viewings: AdminViewingRequest[]
  onNavigate: (tab: AdminTab) => void
}) {
  const stats = overview?.inventoryStats
  const pendingSubmissions = submissions.filter((item) => item.status === "pending_review").slice(0, 4)
  const openViewings = viewings.filter((item) => item.status === "requested").slice(0, 4)
  const maxCategoryCount = Math.max(1, ...(overview?.categoryBreakdown.map((c) => c.total_count) ?? [1]))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("inventory")}
          className="group rounded-2xl border border-[#e5dce8] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#c98bc9] hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <CarFront size={20} aria-hidden="true" />
            </span>
            <span className="rounded-full bg-[#f6f3f7] px-2.5 py-1 text-[11px] font-bold text-[#625b67]">
              {stats?.drafts ?? 0} drafts
            </span>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">
            Published inventory
          </p>
          <p className="mt-1 font-serif text-3xl text-[#171219] tabular-nums">
            {stats?.published ?? 0}
            <span className="ml-1.5 text-sm font-sans font-semibold text-[#716977]">
              / {stats?.total ?? 0} total
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("inventory")}
          className="group rounded-2xl border border-[#e5dce8] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#c98bc9] hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <TrendingUp size={20} aria-hidden="true" />
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
              {stats?.available ?? 0} available
            </span>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">
            Available stock value
          </p>
          <p className="mt-1 font-serif text-3xl text-[#171219] tabular-nums">
            {formatCompactUGX(stats?.totalAvailableValueUgx ?? 0)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("viewings")}
          className="group rounded-2xl border border-[#e5dce8] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#c98bc9] hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <CalendarClock size={20} aria-hidden="true" />
            </span>
            <span className="rounded-full bg-[#f6eaf7] px-2.5 py-1 text-[11px] font-bold text-[#6f3a70]">
              {overview?.viewingStats.confirmed ?? 0} confirmed
            </span>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">
            Pending viewings
          </p>
          <p className="mt-1 font-serif text-3xl text-[#171219] tabular-nums">
            {overview?.viewingStats.requested ?? 0}
            <span className="ml-1.5 text-sm font-sans font-semibold text-[#716977]">
              / {overview?.viewingStats.total ?? 0} total
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("submissions")}
          className="group rounded-2xl border border-[#e5dce8] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#c98bc9] hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <Repeat size={20} aria-hidden="true" />
            </span>
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-800">
              {overview?.submissionStats.seller_accepted ?? 0} seller accepted
            </span>
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">
            Pending sell &amp; trade
          </p>
          <p className="mt-1 font-serif text-3xl text-[#171219] tabular-nums">
            {overview?.submissionStats.pending_review ?? 0}
            <span className="ml-1.5 text-sm font-sans font-semibold text-[#716977]">
              / {overview?.submissionStats.total ?? 0} total
            </span>
          </p>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#824882]">
                Action queue
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#171219]">
                New viewing &amp; test drive requests
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("viewings")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6f3a70] hover:underline"
            >
              Manage all <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {openViewings.length > 0 ? (
              openViewings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee7f0] bg-[#fbf9fc] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#171219]">
                      {item.brand} {item.model} ({item.year})
                    </p>
                    <p className="mt-0.5 text-xs text-[#716977]">
                      {item.customer_name} · {item.request_type === "test_drive" ? "Test drive" : "Viewing"} ·{" "}
                      {item.preferred_at ? new Date(item.preferred_at).toLocaleDateString("en-UG") : "Flexible date"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize ${workflowBadgeClass(item.status)}`}
                  >
                    {item.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-[#dfd5e3] bg-[#fbf9fc] p-4 text-sm text-[#716977]">
                No unconfirmed viewing requests right now.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#824882]">
                Appraisal queue
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#171219]">
                Pending sell &amp; trade requests
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("submissions")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6f3a70] hover:underline"
            >
              Review queue <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {pendingSubmissions.length > 0 ? (
              pendingSubmissions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee7f0] bg-[#fbf9fc] p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#171219]">
                      {item.make} {item.model} ({item.year})
                    </p>
                    <p className="mt-0.5 text-xs text-[#716977]">
                      {item.full_name} · {item.intent === "trade" ? "Part exchange" : "Direct sale"}
                      {item.asking_price_ugx ? ` · ${formatUGX(item.asking_price_ugx)}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${workflowBadgeClass(item.status)}`}
                  >
                    Pending review
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-[#dfd5e3] bg-[#fbf9fc] p-4 text-sm text-[#716977]">
                All seller and trade-in submissions have been reviewed.
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <Layers3 size={17} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-2xl text-[#171219]">Stock mix by body type</h2>
              <p className="text-xs text-[#716977]">
                Available vs total vehicles across your primary catalog categories
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {(overview?.categoryBreakdown ?? []).map((category) => {
              const widthPct = Math.round((category.total_count / maxCategoryCount) * 100)
              return (
                <div key={category.slug}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#171219]">{category.category_name}</span>
                    <span className="text-[#716977] tabular-nums">
                      {category.available_count} available · {category.total_count} total
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#f1ebf3]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#824882] to-[#c98bc9]"
                      style={{ width: `${Math.max(8, widthPct)}%` }}
                    />
                  </div>
                </div>
              )
            })}
            {!overview?.categoryBreakdown.length && (
              <p className="text-sm text-[#716977]">No vehicle categories populated yet.</p>
            )}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#eee7f0] pt-5 text-center">
            <div className="rounded-xl bg-[#fbf9fc] p-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">Available</p>
              <p className="mt-1 font-serif text-2xl text-emerald-700 tabular-nums">
                {stats?.available ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-[#fbf9fc] p-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">Reserved</p>
              <p className="mt-1 font-serif text-2xl text-amber-700 tabular-nums">
                {stats?.reserved ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-[#fbf9fc] p-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">Sold</p>
              <p className="mt-1 font-serif text-2xl text-[#6f3a70] tabular-nums">
                {stats?.sold ?? 0}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
                <Heart size={17} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-xl text-[#171219]">Most-saved cars</h2>
                <p className="text-xs text-[#716977]">Buyer shortlist demand</p>
              </div>
            </div>
            <div className="mt-4 space-y-2.5">
              {(overview?.topSavedVehicles ?? []).length > 0 ? (
                overview!.topSavedVehicles.map((car) => (
                  <Link
                    key={car.id}
                    href={`/vehicle/${car.id}`}
                    target="_blank"
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#eee7f0] px-3.5 py-2.5 transition hover:border-[#c98bc9]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#171219]">
                        {car.brand} {car.model} · {car.year}
                      </p>
                      <p className="text-xs text-[#716977] tabular-nums">{formatUGX(car.price_ugx)}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#f4eaf4] px-2.5 py-1 text-xs font-bold text-[#6f3a70] tabular-nums">
                      {car.save_count} saves
                    </span>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-[#716977]">No buyer favourites recorded yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
                <Bookmark size={17} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-xl text-[#171219]">Recent saved searches</h2>
                <p className="text-xs text-[#716977]">What buyers are actively watching</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {(overview?.recentSavedSearches ?? []).length > 0 ? (
                overview!.recentSavedSearches.map((search) => (
                  <span
                    key={search.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e5dce8] bg-[#fbf9fc] px-3 py-1.5 text-xs font-semibold text-[#171219]"
                  >
                    {search.name}
                  </span>
                ))
              ) : (
                <p className="text-sm text-[#716977]">No saved searches yet.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

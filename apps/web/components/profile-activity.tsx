import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  CarFront,
  Clock3,
  Heart,
  MapPin,
  Search,
} from "lucide-react"
import Link from "next/link"
import { formatUGX } from "@/components/dealership-data"
import { DeleteSavedSearchButton } from "@/components/profile-actions"
import { SellerOfferResponse } from "@/components/seller-offer-response"
import { VehicleCard } from "@/components/vehicle-card"
import type { getProfileActivity } from "@/lib/profile-repository"

type Activity = Awaited<ReturnType<typeof getProfileActivity>>

function SectionHeading({
  icon: Icon,
  title,
  detail,
  count,
}: {
  icon: typeof Heart
  title: string
  detail: string
  count: number
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f4eaf4] text-[#824882]">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-serif text-2xl text-[#171219]">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-[#716977]">{detail}</p>
        </div>
      </div>
      <span className="rounded-full bg-[#f6f3f7] px-3 py-1 text-xs font-bold text-[#625b67]">
        {count}
      </span>
    </div>
  )
}

function EmptyState({
  children,
  href,
  action,
}: {
  children: string
  href: string
  action: string
}) {
  return (
    <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl border border-dashed border-[#d9cddd] bg-[#fbf9fc] p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-xl text-sm leading-6 text-[#716977]">{children}</p>
      <Link
        href={href}
        className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[#171219] px-4 text-xs font-bold text-white transition hover:bg-[#6f3a70]"
      >
        {action}
        <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </div>
  )
}

export function ProfileActivity({ activity }: { activity: Activity }) {
  return (
    <div className="mt-8 space-y-6">
      <section
        id="saved-cars"
        className="scroll-mt-28 rounded-3xl border border-[#e8e1ea] bg-white p-5 sm:p-7"
      >
        <SectionHeading
          icon={Heart}
          title="Saved cars"
          detail="Your shortlist, ready whenever you are."
          count={activity.favorites.length}
        />
        {activity.favorites.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {activity.favorites.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <EmptyState href="/inventory" action="Browse cars">
            Save a car from the inventory and it will be waiting here the next
            time you sign in.
          </EmptyState>
        )}
      </section>

      <section
        id="saved-searches"
        className="scroll-mt-28 rounded-3xl border border-[#e8e1ea] bg-white p-5 sm:p-7"
      >
        <SectionHeading
          icon={Bookmark}
          title="Saved searches"
          detail="Jump back into the filters you care about."
          count={activity.savedSearches.length}
        />
        {activity.savedSearches.length ? (
          <ul className="mt-5 space-y-3">
            {activity.savedSearches.map((search) => {
              const query = new URLSearchParams(search.filters).toString()
              const filters = Object.entries(search.filters)
              return (
                <li
                  key={search.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#e8e1ea] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#171219]">{search.name}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#8a818d]">
                      <CalendarDays size={13} aria-hidden="true" />
                      Saved{" "}
                      {new Date(search.created_at).toLocaleDateString("en-UG")}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {filters.slice(0, 3).map(([key, value]) => (
                        <span
                          key={key}
                          className="rounded-full bg-[#f6f3f7] px-2.5 py-1 text-[11px] font-medium text-[#625b67]"
                        >
                          {key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}: {value}
                        </span>
                      ))}
                      {filters.length > 3 && (
                        <span className="rounded-full bg-[#f6f3f7] px-2.5 py-1 text-[11px] font-medium text-[#625b67]">
                          +{filters.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      href={`/inventory${query ? `?${query}` : ""}`}
                      className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#171219] px-4 text-xs font-bold text-white transition hover:bg-[#6f3a70]"
                    >
                      Run search
                      <Search size={13} aria-hidden="true" />
                    </Link>
                    <DeleteSavedSearchButton id={search.id} />
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState href="/inventory" action="Build a search">
            Save your favourite filters from the inventory page to quickly find
            matching cars again.
          </EmptyState>
        )}
      </section>

      <div id="requests" className="scroll-mt-28 grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-[#e8e1ea] bg-white p-5 sm:p-7">
          <SectionHeading
            icon={CarFront}
            title="Sell or trade"
            detail="Updates on the cars you have submitted."
            count={activity.submissions.length}
          />
          {activity.submissions.length ? (
            <ul className="mt-5 space-y-3">
              {activity.submissions.map((submission) => (
                <li
                  key={submission.id}
                  className="rounded-2xl border border-[#e8e1ea] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#171219]">
                        {submission.make} {submission.model} · {submission.year}
                      </p>
                      <p className="mt-1 text-xs text-[#716977] capitalize">
                        {submission.intent === "trade"
                          ? "Trade-in request"
                          : "Sale request"}{" "}
                        · Submitted{" "}
                        {new Date(submission.created_at).toLocaleDateString(
                          "en-UG"
                        )}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#f4eaf4] px-3 py-1 text-xs font-bold text-[#6f3a70] capitalize">
                      {submission.status === "seller_accepted"
                        ? "Offer accepted"
                        : submission.status === "seller_declined"
                          ? "Offer declined"
                          : submission.status === "listing_in_progress"
                            ? "Preparing listing"
                            : submission.status === "listed"
                              ? "Listed"
                              : submission.status === "offer_sent"
                                ? "Offer awaiting your response"
                                : submission.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  {submission.asking_price_ugx !== null && (
                    <p className="mt-3 text-sm text-[#625b67]">
                      Asking price: {formatUGX(submission.asking_price_ugx)}
                    </p>
                  )}
                  {submission.offer_price_ugx !== null && (
                    <p className="mt-2 text-sm font-bold text-[#386b40]">
                      Offer: {formatUGX(submission.offer_price_ugx)}
                    </p>
                  )}
                  {submission.seller_message && (
                    <p className="mt-2 rounded-xl bg-[#fbf9fc] p-3 text-sm leading-6 text-[#625b67]">
                      {submission.seller_message}
                    </p>
                  )}
                  {submission.status === "offer_sent" && (
                    <SellerOfferResponse submissionId={submission.id} />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState href="/sell-your-car" action="Start a submission">
              Your submitted vehicle details and review status will appear
              here.
            </EmptyState>
          )}
        </section>

        <section className="rounded-3xl border border-[#e8e1ea] bg-white p-5 sm:p-7">
          <SectionHeading
            icon={Clock3}
            title="Viewings & test drives"
            detail="Your appointment requests and their status."
            count={activity.viewings.length}
          />
          {activity.viewings.length ? (
            <ul className="mt-5 space-y-3">
              {activity.viewings.map((request) => (
                <li
                  key={request.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8e1ea] p-4"
                >
                  <div>
                    <Link
                      href={`/vehicle/${request.vehicle_id}`}
                      className="text-sm font-bold text-[#171219] underline decoration-[#c98bc9] underline-offset-4"
                    >
                      {request.brand} {request.model_name} · {request.year}
                    </Link>
                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#716977] capitalize">
                      <MapPin size={12} aria-hidden="true" />
                      {request.request_type?.replace("_", " ") ?? "viewing"}
                    </p>
                    {request.preferred_at && (
                      <p className="mt-1 text-xs text-[#8a818d]">
                        Preferred{" "}
                        {new Date(request.preferred_at).toLocaleString("en-UG")}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-[#f4eaf4] px-3 py-1 text-xs font-bold text-[#6f3a70] capitalize">
                    {request.status.replaceAll("_", " ")}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState href="/inventory" action="Find a car">
              Request a viewing or test drive from a car listing, then track the
              update here.
            </EmptyState>
          )}
        </section>
      </div>
    </div>
  )
}

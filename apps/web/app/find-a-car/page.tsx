import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Compass, MessageCircle } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { VehicleCard } from "@/components/vehicle-card"
import { ugandaBudgetBands } from "@/lib/uganda-budget-bands"
import { getPublishedVehicles } from "@/lib/vehicle-repository"

export const metadata: Metadata = {
  title: "Find a car for your needs in Uganda",
  description:
    "Explore available Uganda listings by how you plan to use the vehicle and your budget in UGX. Ask Orchid Motors to source a vehicle that is not listed.",
  alternates: { canonical: "/find-a-car" },
}

const needs = [
  {
    value: "city",
    label: "Everyday and city driving",
    categories: ["hatchback", "sedan"],
  },
  {
    value: "family",
    label: "Family and group travel",
    categories: ["suv", "mpv", "van", "bus"],
  },
  {
    value: "upcountry",
    label: "Upcountry and rough-road travel",
    categories: ["4x4-off-road", "pickup"],
  },
  {
    value: "business",
    label: "Business, people or cargo",
    categories: ["pickup", "van", "truck", "bus", "commercial"],
  },
  { value: "any", label: "No preference", categories: [] },
] as const

type SearchParams = {
  need?: string | string[]
  budget?: string | string[]
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function parseBudget(value: string) {
  if (!/^\d+$/.test(value)) return undefined
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined
}

export default async function FindACarPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const needValue = firstParam(params.need)
  const selectedNeed = needs.find((need) => need.value === needValue)
  const rawBudget = firstParam(params.budget)
  const budget = parseBudget(rawBudget)
  const hasSearch = Boolean(selectedNeed || budget)
  const vehicles = hasSearch ? await getPublishedVehicles() : []
  const matches = vehicles.filter((vehicle) => {
    if (
      selectedNeed?.categories.length &&
      !selectedNeed.categories.some(
        (category) =>
          vehicle.primaryCategory === category ||
          vehicle.categories.includes(category)
      )
    ) {
      return false
    }
    return budget === undefined || vehicle.price <= budget
  })

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-14 text-white sm:py-18 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#dbaedb] uppercase">
            <Compass size={15} aria-hidden="true" /> Guided car finder · Uganda
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
            Start with how you’ll use it.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">
            Choose a vehicle type and a maximum budget in Ugandan shillings.
            We’ll show matching published listings; confirm condition,
            specifications and availability with the sales desk.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-8 px-5 py-10 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <form
            action="/find-a-car"
            method="get"
            className="rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-sm sm:p-7"
          >
            <h2 className="font-serif text-2xl">What matters most?</h2>
            <label className="mt-5 block text-xs font-bold text-[#625b67]">
              Main use
              <select
                name="need"
                required
                defaultValue={selectedNeed?.value ?? ""}
                className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"
              >
                <option value="" disabled>
                  Choose a starting point
                </option>
                <option value="city">Everyday and city driving</option>
                <option value="family">Family and group travel</option>
                <option value="upcountry">
                  Upcountry and rough-road travel
                </option>
                <option value="business">Business, people or cargo</option>
                <option value="any">No preference</option>
              </select>
            </label>
            <label className="mt-4 block text-xs font-bold text-[#625b67]">
              Maximum budget (UGX, optional)
              <input
                name="budget"
                type="number"
                min="1"
                step="100000"
                inputMode="numeric"
                defaultValue={budget}
                placeholder="e.g. 50000000"
                className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"
              />
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
              {ugandaBudgetBands.map((band) => (
                <span
                  key={band.id}
                  className="rounded-full bg-[#f6f3f7] px-3 py-1.5 text-[11px] font-semibold text-[#625b67]"
                >
                  {band.label}
                </span>
              ))}
            </div>
            <button
              type="submit"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
            >
              Show matching cars <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>

          <div className="mt-5 rounded-2xl border border-[#e2d9e5] bg-white p-5">
            <h2 className="text-sm font-bold">Need a specific vehicle?</h2>
            <p className="mt-2 text-xs leading-5 text-[#716977]">
              Ask about a model, 4x4, pickup, bus, truck or fleet that is not in
              current listings. The team will confirm what can be sourced,
              timing and costs before you commit.
            </p>
            <Link
              href="/vehicle-sourcing"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4"
            >
              Request a vehicle <MessageCircle size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div>
          {!hasSearch ? (
            <div className="rounded-2xl border border-dashed border-[#d8ccdc] bg-white p-8">
              <h2 className="font-serif text-3xl">
                A simpler way to build your shortlist.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#716977]">
                This finder narrows real dealership listings by broad vehicle
                category and the budget you enter. It does not score vehicle
                condition or promise that a category is right for every road.
              </p>
              <Link
                href="/inventory"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4"
              >
                Use detailed inventory filters{" "}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ) : matches.length ? (
            <>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-[0.16em] text-[#824882] uppercase">
                    Matching live listings
                  </p>
                  <h2 className="mt-1 font-serif text-3xl">
                    {matches.length}{" "}
                    {matches.length === 1 ? "vehicle" : "vehicles"} to explore
                  </h2>
                </div>
                {budget && (
                  <p className="text-xs text-[#716977]">
                    Up to UGX {budget.toLocaleString("en-UG")}
                  </p>
                )}
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {matches.slice(0, 6).map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
              {matches.length > 6 && (
                <Link
                  href="/inventory"
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold"
                >
                  Browse all inventory{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#d8ccdc] bg-white p-8">
              <h2 className="font-serif text-3xl">
                No exact match in current listings.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#716977]">
                Tell us what you need and the budget you have in mind. We’ll
                check availability and explain any sourcing or delivery
                arrangements before you decide.
              </p>
              <Link
                href="/vehicle-sourcing"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white"
              >
                Request a vehicle <MessageCircle size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

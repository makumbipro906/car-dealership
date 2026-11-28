"use client"

import { ArrowDownWideNarrow, Search, SlidersHorizontal } from "lucide-react"
import { Suspense, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { VehicleCard } from "@/components/vehicle-card"
import { ugandanLocations, vehicleCategories, vehicles } from "@/components/dealership-data"

function InventoryContent() {
  const params = useSearchParams()
  const category = params.get("category")?.toLowerCase() || ""
  const brand = (params.get("brand") || params.get("make") || "").toLowerCase()
  const year = params.get("year") || ""
  const query = params.get("q")?.trim().toLowerCase() || ""
  const location = params.get("location")?.toLowerCase() || ""
  const condition = params.get("condition")?.toLowerCase() || ""
  const transmission = params.get("transmission")?.toLowerCase() || ""
  const fuel = params.get("fuel")?.toLowerCase() || ""
  const price = params.get("price") || ""
  const sort = params.get("sort") || "recommended"
  const parsePrice = (value: string | null) => {
    const parsed = Number(value)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  }
  const min = parsePrice(params.get("minPrice") || params.get("min"))
  const max = parsePrice(params.get("maxPrice") || params.get("max"))
  const priceRanges: Record<string, { min: number; max: number }> = {
    "under-30m": { min: 0, max: 30000000 },
    "30m-60m": { min: 30000000, max: 60000000 },
    "60m-120m": { min: 60000000, max: 120000000 },
    "120m-plus": { min: 120000000, max: 0 },
  }
  const selectedPriceRange = priceRanges[price]
  const effectiveMin = selectedPriceRange ? selectedPriceRange.min : min
  const effectiveMax = selectedPriceRange ? selectedPriceRange.max : max
  const invalidPriceRange = effectiveMax > 0 && effectiveMin > effectiveMax
  const availableBrands = Array.from(new Set(vehicles.map((vehicle) => vehicle.brand))).sort((a, b) => a.localeCompare(b))
  const availableCategories = vehicleCategories.filter((item) =>
    vehicles.some((vehicle) => vehicle.primaryCategory === item.slug || vehicle.categories.includes(item.slug)),
  )
  const availableYears = Array.from(new Set(vehicles.map((vehicle) => vehicle.year))).sort((a, b) => b - a)
  const availableFuelTypes = Array.from(new Set(vehicles.map((vehicle) => vehicle.fuel))).sort()
  const availableTransmissions = Array.from(new Set(vehicles.map((vehicle) => vehicle.transmission))).sort()
  const selectedBrand = availableBrands.find((item) => item.toLowerCase() === brand) || ""
  const selectedFuel = availableFuelTypes.find((item) => item.toLowerCase() === fuel) || ""
  const selectedTransmission = availableTransmissions.find((item) => item.toLowerCase() === transmission) || ""

  const filtered = useMemo(() => vehicles.filter((vehicle) => {
    if (category && vehicle.primaryCategory !== category && !vehicle.categories.includes(category)) return false
    if (brand && vehicle.brand.toLowerCase() !== brand) return false
    if (query && !`${vehicle.brand} ${vehicle.title}`.toLowerCase().includes(query)) return false
    if (location && vehicle.location?.toLowerCase() !== location) return false
    if (condition && vehicle.condition?.toLowerCase() !== condition) return false
    if (year && vehicle.year !== Number(year)) return false
    if (transmission && vehicle.transmission.toLowerCase() !== transmission) return false
    if (fuel && vehicle.fuel.toLowerCase() !== fuel) return false
    if (effectiveMin && vehicle.price < effectiveMin) return false
    if (effectiveMax && vehicle.price > effectiveMax) return false
    return true
  }), [category, brand, query, location, condition, year, transmission, fuel, effectiveMin, effectiveMax])

  const sorted = useMemo(() => {
    const results = [...filtered]
    if (sort === "price-low-high") results.sort((a, b) => a.price - b.price)
    if (sort === "price-high-low") results.sort((a, b) => b.price - a.price)
    if (sort === "newest") results.sort((a, b) => b.year - a.year)
    if (sort === "oldest") results.sort((a, b) => a.year - b.year)
    return results
  }, [filtered, sort])

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">Uganda car search</p>
          <h1 className="mt-4 font-serif text-5xl sm:text-6xl">Find your next car.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70">Compare sample listings by make, body style, budget and location. Confirm availability, condition and all terms directly with the seller.</p>
        </div>
      </section>
      <section className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
        <form method="get" action="/inventory" className="rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-[0_12px_34px_rgba(23,18,25,.06)] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9e579e]"><SlidersHorizontal size={15} /> Refine your search</p>
              <h2 className="mt-2 font-serif text-2xl">Cars that fit your shortlist</h2>
              <p className="mt-1 text-sm text-[#716977]">Filter the catalogue. Area matching uses seller-provided location only.</p>
            </div>
            <a href="/inventory" className="text-sm font-semibold text-[#716977] underline decoration-[#c98bc9] underline-offset-4">Clear filters</a>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-bold text-[#716977]">
              Make or model
              <input name="q" defaultValue={query} placeholder="e.g. Prado" className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]" />
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Make
              <select name="brand" defaultValue={selectedBrand} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">All makes</option>
                {availableBrands.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Body type
              <select name="category" defaultValue={category} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">All types</option>
                {availableCategories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Location
              <select name="location" defaultValue={location} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">Anywhere in Uganda</option>
                {ugandanLocations.map((item) => <option key={item} value={item.toLowerCase()}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Condition
              <select name="condition" defaultValue={condition} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">New or used</option>
                <option value="new">New</option>
                <option value="foreign used">Foreign used</option>
                <option value="locally used">Locally used</option>
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Minimum price (UGX)
              <input name="minPrice" type="number" min="0" step="1000000" defaultValue={effectiveMin || ""} placeholder="No minimum" className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]" />
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Maximum price (UGX)
              <input name="maxPrice" type="number" min="0" step="1000000" defaultValue={effectiveMax || ""} placeholder="No maximum" className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]" />
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Year
              <select name="year" defaultValue={year} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">Any year</option>
                {availableYears.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Fuel
              <select name="fuel" defaultValue={selectedFuel} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">Any fuel</option>
                {availableFuelTypes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Transmission
              <select name="transmission" defaultValue={selectedTransmission} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="">Any transmission</option>
                {availableTransmissions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#716977]">
              Sort by
              <select name="sort" defaultValue={sort} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]">
                <option value="recommended">Recommended</option>
                <option value="price-low-high">Price: low to high</option>
                <option value="price-high-low">Price: high to low</option>
                <option value="newest">Year: newest first</option>
                <option value="oldest">Year: oldest first</option>
              </select>
            </label>
            <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#9e579e] sm:col-span-2 lg:col-span-4">
              <Search size={16} /> Show matching vehicles
            </button>
          </div>
        </form>

        <section className="mt-7" aria-labelledby="budget-shortcuts">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="budget-shortcuts" className="font-serif text-2xl">Shop by budget</h2>
              <p className="mt-1 text-sm text-[#716977]">Quick price ranges in Ugandan shillings.</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Under UGX 30M", "Affordable city cars", "maxPrice=30000000"],
              ["UGX 30M–60M", "Everyday value", "minPrice=30000001&maxPrice=60000000"],
              ["UGX 60M–120M", "Family and 4x4", "minPrice=60000001&maxPrice=120000000"],
              ["UGX 120M+", "Premium vehicles", "minPrice=120000001"],
            ].map(([label, caption, filter]) => (
              <Link key={label} href={`/inventory?${filter}`} className="rounded-xl border border-[#e2d9e5] bg-white p-4 transition hover:border-[#c98bc9] hover:shadow-sm">
                <span className="block text-sm font-bold">{label}</span>
                <span className="mt-1 block text-xs text-[#716977]">{caption}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#ddd4e0] pb-5">
          <p className="text-sm text-[#716977]"><strong className="text-[#171219]">{sorted.length}</strong> {sorted.length === 1 ? "vehicle" : "vehicles"} match these filters</p>
          <p className="flex items-center gap-2 text-xs text-[#716977]"><ArrowDownWideNarrow size={15} /> Prices shown in Ugandan shillings</p>
        </div>
        {sorted.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sorted.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
          </div>
        ) : (
          <div className="border border-[#ddd4e0] bg-white px-5 py-24 text-center">
            <h2 className="font-serif text-3xl">{invalidPriceRange ? "Check your price range." : "No matching vehicles yet."}</h2>
            <p className="mt-3 text-sm text-[#716977]">{invalidPriceRange ? "The minimum price must be lower than the maximum price." : location ? "No current sample listing includes this seller-provided location. Clear the location filter or ask about viewing options." : "Try broadening your search or clearing the filters to see the sample catalogue."}</p>
            <a href="/inventory" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">View all vehicles</a>
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  )
}

export default function InventoryPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#f6f3f7]" />}><InventoryContent /></Suspense>
}

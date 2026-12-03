import type { Metadata } from "next"
import { ArrowDownWideNarrow, Search, SlidersHorizontal, X } from "lucide-react"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { VehicleCard } from "@/components/vehicle-card"
import { SaveSearchForm } from "@/components/save-search-form"
import type { Vehicle } from "@/components/dealership-data"
import {
  getInventoryFacets,
  getPublishedVehicles,
} from "@/lib/vehicle-repository"
import { buildInventoryFilterChips } from "@/lib/inventory-filters"
import { ugandaBudgetBands } from "@/lib/uganda-budget-bands"

export const metadata: Metadata = {
  title: "Orchid Motors cars for sale in Uganda",
  description:
    "Browse Orchid Motors cars by make, body type, budget, mileage, fuel and transmission. Check UGX prices and ask our team about finance or part exchange.",
  alternates: { canonical: "/inventory" },
}

type SearchParams = Record<string, string | string[] | undefined>
const notSpecified = "__not_specified__"
const controlClass =
  "mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"
const compactControlClass =
  "min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"
const labelClass = "text-xs font-bold text-[#625b67]"

function firstParam(params: SearchParams, key: string) {
  const value = params[key]
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function optionalNumber(value: string) {
  if (!value.trim()) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

function optionLabel(value: string, count: number) {
  return `${value} · ${count} ${count === 1 ? "vehicle" : "vehicles"}`
}

function matchesFacet(selected: string, value?: string | null) {
  if (!selected) return true
  const normalized = value?.trim().toLowerCase() ?? ""
  if (selected === notSpecified)
    return !normalized || normalized === "not specified"
  return normalized === selected.toLowerCase()
}

function InventoryContent({
  params,
  vehicles,
  facets,
}: {
  params: SearchParams
  vehicles: Vehicle[]
  facets: Awaited<ReturnType<typeof getInventoryFacets>>
}) {
  const category = firstParam(params, "category").toLowerCase()
  const brand = (
    firstParam(params, "brand") || firstParam(params, "make")
  ).toLowerCase()
  const year = firstParam(params, "year")
  const query = firstParam(params, "q").trim().toLowerCase()
  const location = firstParam(params, "location").toLowerCase()
  const condition = firstParam(params, "condition").toLowerCase()
  const transmission = firstParam(params, "transmission").toLowerCase()
  const drivetrain = firstParam(params, "drivetrain").toLowerCase()
  const fuel = firstParam(params, "fuel").toLowerCase()
  const price = firstParam(params, "price")
  const color = firstParam(params, "color").toLowerCase()
  const seats = firstParam(params, "seats")
  const sort = firstParam(params, "sort") || "recommended"
  const min = optionalNumber(
    firstParam(params, "minPrice") || firstParam(params, "min")
  )
  const max = optionalNumber(
    firstParam(params, "maxPrice") || firstParam(params, "max")
  )
  const minMileage = optionalNumber(firstParam(params, "minMileage"))
  const maxMileage = optionalNumber(firstParam(params, "maxMileage"))
  const minEngineCc = optionalNumber(firstParam(params, "minEngineCc"))
  const maxEngineCc = optionalNumber(firstParam(params, "maxEngineCc"))
  const mileageUnspecified = firstParam(params, "mileageUnspecified") === "1"
  const engineUnspecified = firstParam(params, "engineUnspecified") === "1"
  const legacyPriceRanges: Record<string, { minPrice: number; maxPrice: number }> = {
    "under-30m": { minPrice: 0, maxPrice: 30000000 },
    "30m-60m": { minPrice: 30000000, maxPrice: 60000000 },
    "60m-120m": { minPrice: 60000000, maxPrice: 120000000 },
    "120m-plus": { minPrice: 120000000, maxPrice: 0 },
  }
  const selectedPriceRange = ugandaBudgetBands.find((band) => band.id === price)
  const legacyPriceRange = legacyPriceRanges[price]
  const effectiveMin =
    selectedPriceRange?.minPrice ?? legacyPriceRange?.minPrice ?? min
  const effectiveMax =
    selectedPriceRange?.maxPrice ?? legacyPriceRange?.maxPrice ?? max
  const invalidPriceRange =
    effectiveMax !== undefined &&
    effectiveMax > 0 &&
    effectiveMin !== undefined &&
    effectiveMin > effectiveMax
  const invalidMileageRange =
    minMileage !== undefined &&
    maxMileage !== undefined &&
    minMileage > maxMileage
  const invalidEngineRange =
    minEngineCc !== undefined &&
    maxEngineCc !== undefined &&
    minEngineCc > maxEngineCc
  const selectedBrand =
    facets.brands.find((item) => item.name.toLowerCase() === brand)?.name || ""
  const selectedFuel =
    fuel === notSpecified
      ? notSpecified
      : facets.fuelTypes
          .find(
            (item) => item.name.toLowerCase() === fuel || item.slug === fuel
          )
          ?.name.toLowerCase() || ""
  const selectedTransmission =
    transmission === notSpecified
      ? notSpecified
      : facets.transmissions
          .find(
            (item) =>
              item.name.toLowerCase() === transmission ||
              item.slug === transmission
          )
          ?.name.toLowerCase() || ""
  const selectedDrivetrain =
    drivetrain === notSpecified
      ? notSpecified
      : facets.drivetrains
          .find(
            (item) =>
              item.name.toLowerCase() === drivetrain || item.slug === drivetrain
          )
          ?.name.toLowerCase() || ""
  const selectedCondition =
    condition === notSpecified
      ? notSpecified
      : facets.conditions
          .find(
            (item) =>
              item.name.toLowerCase() === condition || item.slug === condition
          )
          ?.name.toLowerCase() || ""
  const selectedLocation =
    location === notSpecified
      ? notSpecified
      : facets.locations
          .find((item) => item.name.toLowerCase() === location)
          ?.name.toLowerCase() || ""
  const selectedColor =
    color === notSpecified
      ? notSpecified
      : facets.colors
          .find((item) => item.value.toLowerCase() === color)
          ?.value.toLowerCase() || ""
  const specificationFilters = facets.specifications.map((facet) => ({
    facet,
    selected: firstParam(params, `spec_${facet.slug}`).toLowerCase(),
    min: optionalNumber(firstParam(params, `spec_${facet.slug}_min`)),
    max: optionalNumber(firstParam(params, `spec_${facet.slug}_max`)),
  }))
  const facetLabels: Record<string, Record<string, string>> = {
    brand: Object.fromEntries(
      facets.brands.map((item) => [item.name.toLowerCase(), item.name])
    ),
    category: Object.fromEntries(
      facets.categories.map((item) => [item.slug, item.name])
    ),
    location: Object.fromEntries(
      facets.locations.map((item) => [item.name.toLowerCase(), item.name])
    ),
    condition: Object.fromEntries(
      facets.conditions.map((item) => [item.name.toLowerCase(), item.name])
    ),
    fuel: Object.fromEntries(
      facets.fuelTypes.map((item) => [item.name.toLowerCase(), item.name])
    ),
    transmission: Object.fromEntries(
      facets.transmissions.map((item) => [item.name.toLowerCase(), item.name])
    ),
    drivetrain: Object.fromEntries(
      facets.drivetrains.map((item) => [item.name.toLowerCase(), item.name])
    ),
    seats: Object.fromEntries(
      facets.seats.map((item) => [String(item.value), `${item.value} seats`])
    ),
    color: Object.fromEntries(
      facets.colors.map((item) => [item.value.toLowerCase(), item.value])
    ),
  }
  const activeFilterChips = buildInventoryFilterChips(params, facetLabels)

  const filtered = vehicles.filter((vehicle) => {
    if (
      category &&
      vehicle.primaryCategory !== category &&
      !vehicle.categories.includes(category)
    )
      return false
    if (brand && vehicle.brand.toLowerCase() !== brand) return false
    if (
      query &&
      !`${vehicle.brand} ${vehicle.title}`.toLowerCase().includes(query)
    )
      return false
    if (!matchesFacet(location, vehicle.location)) return false
    if (!matchesFacet(condition, vehicle.condition)) return false
    if (year && vehicle.year !== Number(year)) return false
    if (!matchesFacet(transmission, vehicle.transmission)) return false
    if (!matchesFacet(drivetrain, vehicle.drivetrain)) return false
    if (!matchesFacet(fuel, vehicle.fuel)) return false
    if (effectiveMin !== undefined && vehicle.price < effectiveMin) return false
    if (
      effectiveMax !== undefined &&
      effectiveMax > 0 &&
      vehicle.price > effectiveMax
    )
      return false
    if (
      minMileage !== undefined &&
      (vehicle.mileageKm === undefined
        ? !mileageUnspecified
        : vehicle.mileageKm < minMileage)
    )
      return false
    if (
      maxMileage !== undefined &&
      (vehicle.mileageKm === undefined
        ? !mileageUnspecified
        : vehicle.mileageKm > maxMileage)
    )
      return false
    if (
      minEngineCc !== undefined &&
      (vehicle.engineCapacityCc === undefined
        ? !engineUnspecified
        : vehicle.engineCapacityCc < minEngineCc)
    )
      return false
    if (
      maxEngineCc !== undefined &&
      (vehicle.engineCapacityCc === undefined
        ? !engineUnspecified
        : vehicle.engineCapacityCc > maxEngineCc)
    )
      return false
    if (seats === notSpecified && vehicle.seatingCapacity !== undefined)
      return false
    if (
      seats &&
      seats !== notSpecified &&
      vehicle.seatingCapacity !== Number(seats)
    )
      return false
    if (color && !matchesFacet(color, vehicle.exteriorColor)) return false
    for (const { facet, selected, min, max } of specificationFilters) {
      const value = vehicle.specifications?.[facet.slug]
      if (facet.valueType === "integer" || facet.valueType === "decimal") {
        const includeUnspecified =
          firstParam(params, `spec_${facet.slug}_includeUnspecified`) === "1"
        if (
          min !== undefined &&
          (typeof value !== "number" ? !includeUnspecified : value < min)
        )
          return false
        if (
          max !== undefined &&
          (typeof value !== "number" ? !includeUnspecified : value > max)
        )
          return false
      } else if (selected === notSpecified) {
        if (value !== undefined) return false
      } else if (selected && String(value ?? "").toLowerCase() !== selected) {
        return false
      }
    }
    return true
  })

  const sorted = [...filtered]
  if (sort === "price-low-high") sorted.sort((a, b) => a.price - b.price)
  if (sort === "price-high-low") sorted.sort((a, b) => b.price - a.price)
  if (sort === "newest") sorted.sort((a, b) => b.year - a.year)
  if (sort === "oldest") sorted.sort((a, b) => a.year - b.year)
  const invalidRange =
    invalidPriceRange || invalidMileageRange || invalidEngineRange
  const alternatives =
    sorted.length === 0 && !invalidRange
      ? vehicles
          .map((vehicle) => {
            let score = 0
            if (
              category &&
              (vehicle.primaryCategory === category ||
                vehicle.categories.includes(category))
            )
              score += 4
            if (brand && vehicle.brand.toLowerCase() === brand) score += 4
            if (
              query &&
              `${vehicle.brand} ${vehicle.title}`.toLowerCase().includes(query)
            )
              score += 4
            if (year && vehicle.year === Number(year)) score += 2
            if (effectiveMax && vehicle.price <= effectiveMax) score += 2
            if (effectiveMin !== undefined && vehicle.price >= effectiveMin)
              score += 2
            if (location && vehicle.location?.toLowerCase() === location)
              score += 1
            if (fuel && vehicle.fuel.toLowerCase() === fuel) score += 1
            if (
              transmission &&
              vehicle.transmission.toLowerCase() === transmission
            )
              score += 1
            if (
              seats &&
              seats !== notSpecified &&
              vehicle.seatingCapacity === Number(seats)
            )
              score += 1
            return { vehicle, score }
          })
          .filter((item) => item.score > 0)
          .sort(
            (a, b) => b.score - a.score || a.vehicle.price - b.vehicle.price
          )
          .slice(0, 3)
          .map((item) => item.vehicle)
      : []

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          <p className="text-xs font-bold tracking-[0.22em] text-[#dbaedb] uppercase">
            Uganda car search
          </p>
          <h1 className="mt-4 font-serif text-5xl sm:text-6xl">
            Find your next car.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70">
            Browse Orchid Motors stock by make, body style, budget, location
            and vehicle details. Contact our team to confirm availability,
            condition and sale terms.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8">
        <form
          method="get"
          action="/inventory"
          className="rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-[0_12px_34px_rgba(23,18,25,.06)] sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#9e579e] uppercase">
                <SlidersHorizontal size={15} /> Refine your search
              </p>
              <h2 className="mt-2 font-serif text-2xl">Build your shortlist</h2>
              <p className="mt-1 text-sm text-[#716977]">
                Choose a few essentials or combine the vehicle details below.
                Catalog options show how many available listings have each
                value.
              </p>
            </div>
            <Link
              href="/inventory"
              className="text-sm font-semibold text-[#716977] underline decoration-[#c98bc9] underline-offset-4"
            >
              Clear filters
            </Link>
          </div>
          <div className="mt-6 space-y-5">
            <fieldset className="rounded-xl border border-[#eee8f0] bg-[#fcfbfc] p-4 sm:p-5">
              <legend className="px-2 text-sm font-bold text-[#171219]">
                1. Make, body type &amp; location
              </legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className={labelClass}>
                  Make, model or trim
                  <input
                    name="q"
                    defaultValue={query}
                    placeholder="e.g. Prado"
                    className={controlClass}
                  />
                </label>
                <label className={labelClass}>
                  Make
                  <select
                    name="brand"
                    defaultValue={selectedBrand}
                    className={controlClass}
                  >
                    <option value="">All makes in catalog</option>
                    <optgroup label="Currently listed">
                      {facets.brands
                        .filter((item) => item.count > 0)
                        .map((item) => (
                          <option key={item.slug} value={item.name}>
                            {optionLabel(item.name, item.count)}
                          </option>
                        ))}
                    </optgroup>
                    <optgroup label="Other catalog makes">
                      {facets.brands
                        .filter((item) => item.count === 0)
                        .map((item) => (
                          <option key={item.slug} value={item.name}>
                            {optionLabel(item.name, item.count)}
                          </option>
                        ))}
                    </optgroup>
                  </select>
                </label>
                <label className={labelClass}>
                  Body type or collection
                  <select
                    name="category"
                    defaultValue={category}
                    className={controlClass}
                  >
                    <option value="">All types and collections</option>
                    {Array.from(
                      new Set(facets.categories.map((item) => item.group_name))
                    ).map((group) => (
                      <optgroup key={group} label={group}>
                        {facets.categories
                          .filter((item) => item.group_name === group)
                          .map((item) => (
                            <option key={item.slug} value={item.slug}>
                              {optionLabel(item.name, item.count)}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Seller location
                  <select
                    name="location"
                    defaultValue={selectedLocation}
                    className={controlClass}
                  >
                    <option value="">Anywhere in Uganda</option>
                    {Array.from(
                      new Set(facets.locations.map((item) => item.region))
                    ).map((region) => (
                      <optgroup key={region} label={region}>
                        {facets.locations
                          .filter((item) => item.region === region)
                          .map((item) => (
                            <option
                              key={`${item.name}-${region}`}
                              value={item.name.toLowerCase()}
                            >
                              {optionLabel(item.name, item.count)}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                    {facets.unspecified.location > 0 && (
                      <option value={notSpecified}>
                        {optionLabel(
                          "Location not specified",
                          facets.unspecified.location
                        )}
                      </option>
                    )}
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset className="rounded-xl border border-[#eee8f0] bg-[#fcfbfc] p-4 sm:p-5">
              <legend className="px-2 text-sm font-bold text-[#171219]">
                2. Budget &amp; model year
              </legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className={labelClass}>
                  Minimum price (UGX)
                  <input
                    name="minPrice"
                    type="number"
                    min="0"
                    step="1000000"
                    defaultValue={effectiveMin ?? ""}
                    placeholder="No minimum"
                    className={controlClass}
                  />
                </label>
                <label className={labelClass}>
                  Maximum price (UGX)
                  <input
                    name="maxPrice"
                    type="number"
                    min="0"
                    step="1000000"
                    defaultValue={effectiveMax || ""}
                    placeholder="No maximum"
                    className={controlClass}
                  />
                </label>
                <label className={labelClass}>
                  Model year
                  <select
                    name="year"
                    defaultValue={year}
                    className={controlClass}
                  >
                    <option value="">Any year</option>
                    {facets.years.map((item) => (
                      <option key={item.value} value={item.value}>
                        {optionLabel(String(item.value), item.count)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Sort results
                  <select
                    name="sort"
                    defaultValue={sort}
                    className={controlClass}
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price-low-high">Price: low to high</option>
                    <option value="price-high-low">Price: high to low</option>
                    <option value="newest">Year: newest first</option>
                    <option value="oldest">Year: oldest first</option>
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset className="rounded-xl border border-[#eee8f0] bg-[#fcfbfc] p-4 sm:p-5">
              <legend className="px-2 text-sm font-bold text-[#171219]">
                3. Vehicle details
              </legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className={labelClass}>
                  Condition
                  <select
                    name="condition"
                    defaultValue={selectedCondition}
                    className={controlClass}
                  >
                    <option value="">Any condition</option>
                    {facets.conditions.map((item) => (
                      <option key={item.slug} value={item.name.toLowerCase()}>
                        {optionLabel(item.name, item.count)}
                      </option>
                    ))}
                    {facets.unspecified.condition > 0 && (
                      <option value={notSpecified}>
                        {optionLabel(
                          "Not specified",
                          facets.unspecified.condition
                        )}
                      </option>
                    )}
                  </select>
                </label>
                <label className={labelClass}>
                  Fuel type
                  <select
                    name="fuel"
                    defaultValue={selectedFuel}
                    className={controlClass}
                  >
                    <option value="">Any fuel type</option>
                    {facets.fuelTypes.map((item) => (
                      <option key={item.slug} value={item.name.toLowerCase()}>
                        {optionLabel(item.name, item.count)}
                      </option>
                    ))}
                    {facets.unspecified.fuel > 0 && (
                      <option value={notSpecified}>
                        {optionLabel("Not specified", facets.unspecified.fuel)}
                      </option>
                    )}
                  </select>
                </label>
                <label className={labelClass}>
                  Transmission
                  <select
                    name="transmission"
                    defaultValue={selectedTransmission}
                    className={controlClass}
                  >
                    <option value="">Any transmission</option>
                    {facets.transmissions.map((item) => (
                      <option key={item.slug} value={item.name.toLowerCase()}>
                        {optionLabel(item.name, item.count)}
                      </option>
                    ))}
                    {facets.unspecified.transmission > 0 && (
                      <option value={notSpecified}>
                        {optionLabel(
                          "Not specified",
                          facets.unspecified.transmission
                        )}
                      </option>
                    )}
                  </select>
                </label>
                <label className={labelClass}>
                  Drivetrain
                  <select
                    name="drivetrain"
                    defaultValue={selectedDrivetrain}
                    className={controlClass}
                  >
                    <option value="">Any drivetrain</option>
                    {facets.drivetrains.map((item) => (
                      <option key={item.slug} value={item.name.toLowerCase()}>
                        {optionLabel(item.name, item.count)}
                      </option>
                    ))}
                    {facets.unspecified.drivetrain > 0 && (
                      <option value={notSpecified}>
                        {optionLabel(
                          "Not specified",
                          facets.unspecified.drivetrain
                        )}
                      </option>
                    )}
                  </select>
                </label>
                <div className={labelClass}>
                  <label htmlFor="minMileage">Minimum mileage (km)</label>
                  <input
                    id="minMileage"
                    name="minMileage"
                    type="number"
                    min="0"
                    step="1000"
                    defaultValue={firstParam(params, "minMileage")}
                    placeholder="No minimum"
                    className={controlClass}
                  />
                  {facets.unspecified.mileage > 0 && (
                    <label className="mt-2 flex items-center gap-2 font-medium text-[#716977]">
                      <input
                        type="checkbox"
                        name="mileageUnspecified"
                        value="1"
                        defaultChecked={mileageUnspecified}
                      />
                      Include listings without mileage (
                      {facets.unspecified.mileage})
                    </label>
                  )}
                </div>
                <label className={labelClass}>
                  Maximum mileage (km)
                  <input
                    name="maxMileage"
                    type="number"
                    min="0"
                    step="1000"
                    defaultValue={firstParam(params, "maxMileage")}
                    placeholder="No maximum"
                    className={controlClass}
                  />
                </label>
                <div className={labelClass}>
                  <label htmlFor="minEngineCc">Minimum engine size (cc)</label>
                  <input
                    id="minEngineCc"
                    name="minEngineCc"
                    type="number"
                    min="0"
                    step="100"
                    defaultValue={firstParam(params, "minEngineCc")}
                    placeholder="No minimum"
                    className={controlClass}
                  />
                  {facets.unspecified.engine_capacity > 0 && (
                    <label className="mt-2 flex items-center gap-2 font-medium text-[#716977]">
                      <input
                        type="checkbox"
                        name="engineUnspecified"
                        value="1"
                        defaultChecked={engineUnspecified}
                      />
                      Include listings without engine size (
                      {facets.unspecified.engine_capacity})
                    </label>
                  )}
                </div>
                <label className={labelClass}>
                  Maximum engine size (cc)
                  <input
                    name="maxEngineCc"
                    type="number"
                    min="0"
                    step="100"
                    defaultValue={firstParam(params, "maxEngineCc")}
                    placeholder="No maximum"
                    className={controlClass}
                  />
                </label>
                <label className={labelClass}>
                  Seating capacity
                  <select
                    name="seats"
                    defaultValue={seats}
                    className={controlClass}
                  >
                    <option value="">Any seating capacity</option>
                    {facets.seats.map((item) => (
                      <option key={item.value} value={item.value}>
                        {optionLabel(`${item.value} seats`, item.count)}
                      </option>
                    ))}
                    {facets.unspecified.seats > 0 && (
                      <option value={notSpecified}>
                        {optionLabel("Not specified", facets.unspecified.seats)}
                      </option>
                    )}
                  </select>
                </label>
                <label className={labelClass}>
                  Exterior color
                  <select
                    name="color"
                    defaultValue={selectedColor}
                    className={controlClass}
                  >
                    <option value="">Any color</option>
                    {facets.colors.map((item) => (
                      <option key={item.value} value={item.value.toLowerCase()}>
                        {optionLabel(item.value, item.count)}
                      </option>
                    ))}
                    {facets.unspecified.color > 0 && (
                      <option value={notSpecified}>
                        {optionLabel("Not specified", facets.unspecified.color)}
                      </option>
                    )}
                  </select>
                </label>
              </div>
            </fieldset>

            {facets.specifications.length > 0 && (
              <fieldset className="rounded-xl border border-[#eee8f0] bg-[#fcfbfc] p-4 sm:p-5">
                <legend className="px-2 text-sm font-bold text-[#171219]">
                  4. Additional specifications
                </legend>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {facets.specifications.map((facet) => {
                    const selected = firstParam(params, `spec_${facet.slug}`)
                    const numeric =
                      facet.valueType === "integer" ||
                      facet.valueType === "decimal"
                    if (numeric) {
                      return (
                        <div key={facet.slug} className={labelClass}>
                          {facet.name}
                          {facet.unit ? ` (${facet.unit})` : ""}
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <input
                              name={`spec_${facet.slug}_min`}
                              type="number"
                              step={facet.valueType === "integer" ? "1" : "any"}
                              defaultValue={firstParam(
                                params,
                                `spec_${facet.slug}_min`
                              )}
                              placeholder="Min"
                              aria-label={`Minimum ${facet.name}`}
                              className={compactControlClass}
                            />
                            <input
                              name={`spec_${facet.slug}_max`}
                              type="number"
                              step={facet.valueType === "integer" ? "1" : "any"}
                              defaultValue={firstParam(
                                params,
                                `spec_${facet.slug}_max`
                              )}
                              placeholder="Max"
                              aria-label={`Maximum ${facet.name}`}
                              className={compactControlClass}
                            />
                          </div>
                          {facet.unspecifiedCount > 0 && (
                            <label className="mt-2 flex items-center gap-2 font-medium text-[#716977]">
                              <input
                                type="checkbox"
                                name={`spec_${facet.slug}_includeUnspecified`}
                                value="1"
                                defaultChecked={
                                  firstParam(
                                    params,
                                    `spec_${facet.slug}_includeUnspecified`
                                  ) === "1"
                                }
                              />
                              Include unspecified ({facet.unspecifiedCount})
                            </label>
                          )}
                        </div>
                      )
                    }
                    return (
                      <label key={facet.slug} className={labelClass}>
                        {facet.name}
                        {facet.unit ? ` (${facet.unit})` : ""}
                        <select
                          name={`spec_${facet.slug}`}
                          defaultValue={selected}
                          className={controlClass}
                        >
                          <option value="">
                            Any {facet.name.toLowerCase()}
                          </option>
                          {facet.options.map((option) => (
                            <option
                              key={option.value}
                              value={option.value.toLowerCase()}
                            >
                              {optionLabel(option.value, option.count)}
                            </option>
                          ))}
                          <option value={notSpecified}>
                            {optionLabel(
                              "Not specified",
                              facet.unspecifiedCount
                            )}
                          </option>
                        </select>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )}

            <div className="flex flex-col gap-3 border-t border-[#eee8f0] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-xs leading-5 text-[#716977]">
                Active catalog values are shown even when there are no current
                matches. Results include published, available vehicles only.
              </p>
              <button
                type="submit"
                className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#171219] px-6 text-sm font-bold text-white transition hover:bg-[#9e579e]"
              >
                <Search size={16} /> Show matching vehicles
              </button>
            </div>
          </div>
        </form>

        {activeFilterChips.length > 0 && (
          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            aria-label="Active filters"
          >
            <span className="mr-1 text-xs font-bold tracking-[0.12em] text-[#716977] uppercase">
              Active filters
            </span>
            {activeFilterChips.map((chip) => (
              <Link
                key={chip.key}
                href={chip.href}
                aria-label={`Remove ${chip.label}`}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#d8c5da] bg-white px-3 py-1.5 text-xs font-semibold text-[#514a55] transition hover:border-[#9e579e] hover:text-[#171219]"
              >
                {chip.label} <X size={12} aria-hidden="true" />
              </Link>
            ))}
            <Link
              href="/inventory"
              className="ml-1 text-xs font-bold underline decoration-[#c98bc9] underline-offset-4"
            >
              Clear all
            </Link>
          </div>
        )}

        <section className="mt-7" aria-labelledby="budget-shortcuts">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="budget-shortcuts" className="font-serif text-2xl">
                Shop by budget
              </h2>
              <p className="mt-1 text-sm text-[#716977]">
                Quick price ranges in Ugandan shillings.
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ugandaBudgetBands.map(({ id, label, caption }) => (
              <Link
                key={id}
                href={`/inventory?price=${id}`}
                className="rounded-xl border border-[#e2d9e5] bg-white p-4 transition hover:border-[#c98bc9] hover:shadow-sm"
              >
                <span className="block text-sm font-bold">{label}</span>
                <span className="mt-1 block text-xs text-[#716977]">
                  {caption}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-10 mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#ddd4e0] pb-5">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#9e579e] uppercase">
              Inventory results
            </p>
            <h2 className="mt-1 font-serif text-2xl">Available vehicles</h2>
            <p className="mt-1 text-sm text-[#716977]">
              <strong className="text-[#171219]">{sorted.length}</strong>{" "}
              {sorted.length === 1 ? "vehicle matches" : "vehicles match"} these
              filters
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <SaveSearchForm
              filters={Object.fromEntries(
                [
                  ...[
                    "q",
                    "brand",
                    "category",
                    "location",
                    "condition",
                    "year",
                    "minPrice",
                    "maxPrice",
                    "fuel",
                    "transmission",
                    "drivetrain",
                    "minMileage",
                    "maxMileage",
                    "mileageUnspecified",
                    "minEngineCc",
                    "maxEngineCc",
                    "engineUnspecified",
                    "seats",
                    "color",
                    "sort",
                  ],
                  ...facets.specifications.flatMap(({ slug, valueType }) =>
                    valueType === "integer" || valueType === "decimal"
                      ? [
                          `spec_${slug}_min`,
                          `spec_${slug}_max`,
                          `spec_${slug}_includeUnspecified`,
                        ]
                      : [`spec_${slug}`]
                  ),
                ]
                  .map((key) => [key, firstParam(params, key)])
                  .filter(([, value]) => value)
              )}
            />
            <p className="flex items-center gap-2 text-xs text-[#716977]">
              <ArrowDownWideNarrow size={15} /> Prices shown in Ugandan
              shillings
            </p>
          </div>
        </div>
        {sorted.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sorted.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="border border-[#ddd4e0] bg-white px-5 py-24 text-center">
            <h2 className="font-serif text-3xl">
              {invalidRange
                ? "Check your selected ranges."
                : "No matching vehicles yet."}
            </h2>
            <p className="mt-3 text-sm text-[#716977]">
              {invalidRange
                ? "Each minimum must be lower than or equal to its maximum."
                : "Try broadening your search, removing a filter above or clearing the filters to see all available listings."}
            </p>
            <a
              href="/inventory"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white"
            >
              View all vehicles
            </a>
          </div>
        )}
        {alternatives.length > 0 && (
          <section className="mt-12" aria-labelledby="alternatives-heading">
            <h2 id="alternatives-heading" className="font-serif text-3xl">
              Available alternatives
            </h2>
            <p className="mt-2 text-sm text-[#716977]">
              These live listings share some of your selected details, but they
              are not exact matches. Compare them or remove a filter to refine
              your search.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {alternatives.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          </section>
        )}
      </section>
      <SiteFooter />
    </main>
  )
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const vehicles = await getPublishedVehicles()
  const facets = await getInventoryFacets()
  return (
    <InventoryContent params={params} vehicles={vehicles} facets={facets} />
  )
}

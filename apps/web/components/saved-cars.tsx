"use client"

import { Heart, LoaderCircle } from "lucide-react"
import Link from "next/link"
import type { Vehicle } from "./dealership-data"
import { useFavorites } from "./favorites-provider"
import { VehicleCard } from "./vehicle-card"

export function SavedCars({ vehicles }: { vehicles: Vehicle[] }) {
  const { favoriteIds, accountKnown } = useFavorites()
  const savedVehicles = vehicles.filter((vehicle) =>
    favoriteIds.has(vehicle.id)
  )

  return (
    <section
      id="saved-cars"
      className="scroll-mt-28"
      aria-labelledby="saved-cars-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ddd4e0] pb-5">
        <div>
          <h2
            id="saved-cars-heading"
            className="flex items-center gap-2 font-serif text-3xl"
          >
            <Heart size={24} className="text-[#824882]" aria-hidden="true" />
            Your saved cars
          </h2>
          <p className="mt-2 text-sm text-[#716977]">
            {accountKnown
              ? `${savedVehicles.length} ${savedVehicles.length === 1 ? "vehicle" : "vehicles"} in your shortlist`
              : "Loading your shortlist…"}
          </p>
        </div>
        <Link
          href="/inventory"
          className="inline-flex min-h-11 items-center rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
        >
          Browse inventory
        </Link>
      </div>

      <div className="mt-7" aria-live="polite">
        {!accountKnown ? (
          <div
            role="status"
            className="flex items-center justify-center gap-3 rounded-2xl border border-[#e2d9e5] bg-white px-5 py-16 text-sm text-[#716977]"
          >
            <LoaderCircle
              size={18}
              className="animate-spin text-[#824882]"
              aria-hidden="true"
            />
            Loading saved cars…
          </div>
        ) : savedVehicles.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#e2d9e5] bg-white px-5 py-16 text-center">
            <Heart
              size={30}
              className="mx-auto text-[#c98bc9]"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-serif text-2xl">No saved cars yet.</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#716977]">
              Tap the heart on any listing to keep it here. Your shortlist stays
              available while you compare prices, research and plan a viewing.
            </p>
            <Link
              href="/inventory"
              className="mt-6 inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
            >
              Find a car to save
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

"use client"

import { useRef } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import Link from "next/link"
import { vehicleCategories, type Vehicle, type VehicleCategory } from "./dealership-data"

export function CategoryCard({
  category,
}: {
  category: VehicleCategory
}) {
  return (
    <Link
      href={`/inventory?category=${category.slug}`}
      aria-label={`Browse ${category.name} vehicles`}
      className="group relative block aspect-[1.48] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl bg-[#171219] text-left outline-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(44,29,49,0.18)] focus-visible:ring-2 focus-visible:ring-[#9e579e] focus-visible:ring-offset-2 sm:w-[330px] sm:aspect-[1.7] xl:w-[360px]"
    >
      <img src={category.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.05]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#171219]/95 via-[#171219]/20 to-[#171219]/5" />
      <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-[#171219]/30 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm">
        Browse type
      </span>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white sm:p-5">
        <div>
          <h3 className="font-serif text-xl leading-tight min-[400px]:text-2xl lg:text-3xl">{category.name}</h3>
          <p className="mt-2 text-xs leading-5 text-white/80 sm:text-sm">{category.description}</p>
        </div>
        <span className="ml-2 grid size-10 shrink-0 place-items-center rounded-full border border-white/45 transition group-hover:border-[#c98bc9] group-hover:bg-[#c98bc9] group-hover:text-[#171219]">
          <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  )
}

export function CategorySection({ vehicles }: { vehicles: Vehicle[] }) {
  const categoryTrackRef = useRef<HTMLDivElement>(null)
  const vehicleCounts = new Map<string, number>()
  for (const vehicle of vehicles) {
    for (const slug of new Set([vehicle.primaryCategory, ...vehicle.categories])) {
      vehicleCounts.set(slug, (vehicleCounts.get(slug) ?? 0) + 1)
    }
  }
  const categoriesWithListings = vehicleCategories.filter((category) => (vehicleCounts.get(category.slug) ?? 0) > 0)

  function scrollCategories(direction: -1 | 1) {
    const track = categoryTrackRef.current
    if (!track) return

    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
  }

  return (
    <section id="categories" className="bg-[#f3eef4] py-16 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#9e579e]">Start with the way you drive</p>
            <h2 className="font-serif text-4xl leading-tight tracking-[-0.03em] sm:text-5xl">Shop by category</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#716977]">Choose a vehicle type to filter the Orchid Motors selection. Swipe or use the arrows to explore.</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => scrollCategories(-1)} aria-label="Show previous vehicle categories" className="grid size-11 place-items-center rounded-full border border-[#d4cad7] bg-white text-[#312735] transition hover:border-[#c98bc9] hover:bg-[#fcfaff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e579e]">
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollCategories(1)} aria-label="Show more vehicle categories" className="grid size-11 place-items-center rounded-full border border-[#d4cad7] bg-white text-[#312735] transition hover:border-[#c98bc9] hover:bg-[#fcfaff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e579e]">
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div ref={categoryTrackRef} role="region" aria-label="Vehicle categories" tabIndex={0} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e579e] sm:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categoriesWithListings.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

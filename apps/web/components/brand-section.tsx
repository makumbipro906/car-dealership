"use client"

import Link from "next/link"
import { brands, vehicles, type Brand } from "./dealership-data"

export function BrandCard({ brand }: { brand: Brand }) {
  return (
    <Link href={`/inventory?brand=${encodeURIComponent(brand.name)}`} className="group flex min-h-[88px] w-full max-w-[148px] flex-col items-center justify-center rounded-xl border border-[#e3dce5] bg-white px-3 py-3 text-center transition duration-300 hover:-translate-y-0.5 hover:border-[#c98bc9] hover:bg-[#faf7fb] hover:shadow-[0_6px_16px_rgba(158,87,158,0.10)] sm:min-h-[96px] sm:px-4" aria-label={`Shop ${brand.name} vehicles`}>
      {brand.logoUrl ? (
        <img src={brand.logoUrl} alt="" className="mb-2 h-7 w-9 object-contain opacity-70 grayscale transition group-hover:opacity-100 sm:h-8" />
      ) : null}
      <span className="text-[11px] font-semibold leading-tight tracking-[0.02em] text-[#4b4350] sm:text-xs">{brand.name}</span>
    </Link>
  )
}

export function BrandSection() {
  const brandsWithListings = brands.filter((brand) => vehicles.some((vehicle) => vehicle.brand === brand.name))

  return (
    <section id="brands" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#9e579e]">Browse the catalogue</p>
          <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Shop by Brand</h2>
          <p className="mt-4 text-sm text-[#716977]">Choose a brand with vehicles in the current sample catalogue.</p>
        </div>
        <div className="mx-auto grid max-w-[1000px] grid-cols-[repeat(auto-fill,minmax(100px,1fr))] justify-items-center gap-2.5 sm:gap-4">
          {brandsWithListings.map((brand) => <BrandCard key={brand.slug} brand={brand} />)}
        </div>
      </div>
    </section>
  )
}

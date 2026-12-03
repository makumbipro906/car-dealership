"use client"

import { Fuel, Gauge, Heart, MessageCircle, MoveRight } from "lucide-react"
import Link from "next/link"
import { useFavorites } from "./favorites-provider"
import { formatUGX, type Vehicle } from "./dealership-data"
import { VehiclePhoto } from "./vehicle-photo"
import { dealership } from "@/lib/dealership"
import { whatsappHref } from "@/lib/contact"

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { favoriteIds, compareIds, toggleFavorite, toggleCompare } = useFavorites()
  const favorite = favoriteIds.has(vehicle.id)
  const compared = compareIds.includes(vehicle.id)
  const enquiry = whatsappHref(
    `Hello ${dealership.name}, please confirm current availability, condition and viewing options for the ${vehicle.year} ${vehicle.title} listed at ${formatUGX(vehicle.price)}.`
  )

  return (
    <article className="group overflow-hidden border border-[#dcd4df] bg-white">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ece7ed]">
        <VehiclePhoto
          src={vehicle.image}
          alt={vehicle.title}
          className="size-full transition duration-700 group-hover:scale-[1.03]"
        />
        {vehicle.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-[#171219] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
            {vehicle.badge}
          </span>
        )}
        <button type="button" onClick={() => void toggleFavorite(vehicle.id)} aria-label={favorite ? "Remove from favorites" : "Add to favorites"} className={`absolute right-4 top-4 grid size-10 place-items-center rounded-full border backdrop-blur-md ${favorite ? "border-[#c98bc9] bg-[#c98bc9] text-[#171219]" : "border-white/70 bg-white/85 text-[#171219]"}`}>
          <Heart size={17} fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9e579e]">{vehicle.condition ? `${vehicle.condition} · ` : ""}{vehicle.category} · {vehicle.year}</p>
        <h3 className="min-h-14 font-serif text-[23px] leading-tight text-[#171219]">{vehicle.title}</h3>
        <p className="mt-3 text-lg font-bold text-[#171219]">{formatUGX(vehicle.price)}</p>
        {vehicle.location && <p className="mt-1 text-xs text-[#716977]">{vehicle.location}, Uganda</p>}
        <div className="mt-5 grid grid-cols-2 border-y border-[#e8e1ea] py-3 text-xs text-[#716977]">
          <span className="flex items-center gap-2"><Gauge size={14} /> {vehicle.mileage}</span>
          <span className="flex items-center gap-2"><Fuel size={14} /> {vehicle.fuel}</span>
        </div>
        <button type="button" onClick={() => toggleCompare(vehicle.id)} aria-pressed={compared} className="mt-4 text-xs font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4">
          {compared ? "Added to compare · Remove" : "Add to compare"}
        </button>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link href={`/vehicle/${vehicle.id}`} className="flex min-h-11 items-center justify-between gap-2 rounded-full bg-[#171219] px-4 text-sm font-bold text-white">
            View vehicle <MoveRight size={17} />
          </Link>
          <a href={enquiry} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d4cad7] px-3 text-center text-xs font-bold text-[#6f3a70] hover:bg-[#f6f3f7]">
            <MessageCircle size={15} aria-hidden="true" /> Check availability
          </a>
        </div>
      </div>
    </article>
  )
}

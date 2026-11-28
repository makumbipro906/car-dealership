"use client"

import { Fuel, Gauge, Heart, MoveRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { formatUGX, type Vehicle } from "./dealership-data"

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const [favorite, setFavorite] = useState(false)

  useEffect(() => {
    setFavorite(localStorage.getItem(`favorite-${vehicle.id}`) === "true")
  }, [vehicle.id])

  function toggleFavorite() {
    const next = !favorite
    setFavorite(next)
    localStorage.setItem(`favorite-${vehicle.id}`, String(next))
  }

  return (
    <article className="group overflow-hidden border border-[#dcd4df] bg-white">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ece7ed]">
        <img src={vehicle.image} alt={vehicle.title} className="size-full object-cover transition duration-700 group-hover:scale-[1.03]" />
        {vehicle.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-[#171219] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
            {vehicle.badge}
          </span>
        )}
        <button type="button" onClick={toggleFavorite} aria-label={favorite ? "Remove from favorites" : "Add to favorites"} className={`absolute right-4 top-4 grid size-10 place-items-center rounded-full border backdrop-blur-md ${favorite ? "border-[#c98bc9] bg-[#c98bc9] text-[#171219]" : "border-white/70 bg-white/85 text-[#171219]"}`}>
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
        <Link href={`/vehicle/${vehicle.id}`} className="mt-5 flex items-center justify-between text-sm font-bold text-[#171219]">
          View vehicle <MoveRight size={18} className="transition group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  )
}

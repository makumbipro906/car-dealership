"use client"

import { ArrowRight, CarFront, ExternalLink, LoaderCircle, LocateFixed, MapPin, Navigation, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { dealership, fullAddress } from "@/lib/dealership"
import {
  formatDistance,
  googleDirectionsUrl,
  googleMapsUrl,
  haversineDistanceKm,
  isValidCoordinates,
  sortDistancesByDistance,
  ugandaDistricts,
  type Coordinates,
} from "@/lib/uganda-locations"

type LocationStatus = "idle" | "locating" | "ready" | "error"

export function LocationFinder({ inventoryCounts }: { inventoryCounts: Record<string, number> }) {
  const [selectedDistrict, setSelectedDistrict] = useState("Kampala")
  const [deviceCoordinates, setDeviceCoordinates] = useState<Coordinates | null>(null)
  const [status, setStatus] = useState<LocationStatus>("idle")
  const [error, setError] = useState("")
  const district = ugandaDistricts.find((item) => item.name === selectedDistrict) ?? ugandaDistricts[0]!
  const origin = deviceCoordinates ?? district
  const nearest = useMemo(() => sortDistancesByDistance(origin, ugandaDistricts), [origin])
  const showroomDistance = haversineDistanceKm(origin, dealership.geo)
  const inventoryTotal = Object.values(inventoryCounts).reduce((total, count) => total + count, 0)

  function useDeviceLocation() {
    setError("")
    if (!("geolocation" in navigator)) {
      setStatus("error")
      setError("This browser does not provide location. Choose a district below instead.")
      return
    }
    setStatus("locating")
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        if (!isValidCoordinates(coordinates)) {
          setStatus("error")
          setError("Your device returned an invalid position. Choose a district below instead.")
          return
        }
        setDeviceCoordinates(coordinates)
        setStatus("ready")
      },
      (positionError) => {
        setStatus("error")
        setError(positionError.code === positionError.PERMISSION_DENIED
          ? "Location permission was not granted. Choose a district below; no location is stored."
          : positionError.code === positionError.TIMEOUT
            ? "Getting your position took too long. Try again or choose a district below."
            : "Your position is unavailable right now. Choose a district below instead.")
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    )
  }

  function chooseDistrict(name: string) {
    setSelectedDistrict(name)
    setDeviceCoordinates(null)
    setStatus("idle")
    setError("")
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e2d9e5] bg-white shadow-[0_12px_34px_rgba(23,18,25,.06)]" aria-labelledby="location-finder-heading">
      <div className="bg-[#171219] p-5 text-white sm:p-7">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]"><LocateFixed size={15} aria-hidden="true" /> One-shot location check</p>
        <h2 id="location-finder-heading" className="mt-2 font-serif text-3xl">Which inventory areas are closest?</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">Use your device location once, or choose a district. We rank inventory areas by straight-line distance and show live listing counts. Your coordinates are not saved, tracked or sent to our server.</p>
        <div className="mt-5 flex flex-wrap items-end gap-3">
          <button type="button" onClick={useDeviceLocation} disabled={status === "locating"} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c98bc9] px-5 text-sm font-bold text-[#171219] transition hover:bg-[#ddaedb] disabled:cursor-wait disabled:opacity-70">
            {status === "locating" ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={16} aria-hidden="true" />}
            {status === "locating" ? "Getting location…" : "Use my location"}
          </button>
          {deviceCoordinates && (
            <button type="button" onClick={() => chooseDistrict(selectedDistrict)} className="min-h-11 rounded-full border border-white/25 px-4 text-xs font-bold text-white/80 transition hover:border-white/50 hover:text-white">Clear device location</button>
          )}
          <label className="min-w-[180px] flex-1 text-xs font-bold text-white/70 sm:max-w-[240px]">
            Or choose a starting district
            <select value={selectedDistrict} onChange={(event) => chooseDistrict(event.currentTarget.value)} className="mt-2 min-h-11 w-full rounded-lg border border-white/20 bg-[#2a222e] px-3 text-sm text-white outline-[#dbaedb]">
              {ugandaDistricts.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 min-h-5 text-xs leading-5 text-white/65" role="status" aria-live="polite">
          {status === "ready" && deviceCoordinates && <span>Using your device position: {deviceCoordinates.latitude.toFixed(4)}, {deviceCoordinates.longitude.toFixed(4)}. This is not a live tracker.</span>}
          {status === "error" && <span className="text-[#ffd2d2]">{error}</span>}
          {status !== "ready" && status !== "error" && <span>Using the approximate centre of {district.name} district. Distances are planning estimates, not road distances.</span>}
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl">Inventory areas, nearest first</h3>
            <p className="mt-1 text-xs text-[#716977]">{inventoryTotal} published {inventoryTotal === 1 ? "vehicle" : "vehicles"} across the listed districts</p>
          </div>
          <span className="rounded-full bg-[#f4eaf4] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#824882]">Straight-line distance</span>
        </div>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {nearest.map(({ place, distanceKm }, index) => {
            const count = inventoryCounts[place.name] ?? 0
            return (
              <li key={place.name} className={`rounded-xl border p-4 ${index === 0 ? "border-[#c98bc9] bg-[#fbf7fb]" : "border-[#e2d9e5] bg-white"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold"><MapPin size={15} className="text-[#824882]" aria-hidden="true" />{place.name}</p>
                    <p className="mt-1 text-xs text-[#716977]">{place.region} region · District-centre estimate</p>
                  </div>
                  <p className="whitespace-nowrap text-sm font-bold">{formatDistance(distanceKm)}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eee8f0] pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#716977]"><CarFront size={14} aria-hidden="true" />{count} {count === 1 ? "car" : "cars"}</span>
                  <div className="flex gap-3 text-xs font-bold">
                    <Link href={`/inventory?location=${encodeURIComponent(place.name)}`} className="inline-flex items-center gap-1 text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4">View cars <ArrowRight size={12} aria-hidden="true" /></Link>
                    <a href={googleMapsUrl(place)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#625b67] underline underline-offset-4">Map <ExternalLink size={11} aria-hidden="true" /></a>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="mt-7 grid gap-5 rounded-2xl bg-[#f6f3f7] p-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold"><MapPin size={16} className="text-[#824882]" aria-hidden="true" /> {dealership.name} showroom</p>
            <p className="mt-2 text-sm leading-6 text-[#625b67]">{fullAddress}</p>
            <p className="mt-1 text-xs text-[#716977]">About {formatDistance(showroomDistance)} straight-line from your selected origin · {dealership.hoursSummary}</p>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#716977]"><ShieldCheck size={13} aria-hidden="true" /> Showroom coordinates are approximate; call before travelling.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={googleDirectionsUrl(dealership.geo)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"><Navigation size={15} aria-hidden="true" /> Directions</a>
            <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold">Contact</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

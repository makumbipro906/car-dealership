import type { Metadata } from "next"
import { Clock, MapPin, Navigation, Phone, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { LocationFinder } from "@/components/location-finder"
import { PageHeader } from "@/components/page-header"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { dealership, fullAddress } from "@/lib/dealership"
import { getPublishedVehicles } from "@/lib/vehicle-repository"
import { ugandaDistricts } from "@/lib/uganda-locations"

export const metadata: Metadata = {
  title: "Find cars near you in Uganda",
  description:
    "Use a private one-shot location check or choose a district to see nearby inventory areas, live vehicle counts, approximate distances and directions to the Kampala showroom.",
  alternates: { canonical: "/showrooms" },
}

export const dynamic = "force-dynamic"

export default async function ShowroomsPage() {
  const vehicles = await getPublishedVehicles()
  const inventoryCounts: Record<string, number> = {}
  for (const district of ugandaDistricts) inventoryCounts[district.name] = 0
  for (const vehicle of vehicles) {
    if (vehicle.location && vehicle.location in inventoryCounts) inventoryCounts[vehicle.location] = (inventoryCounts[vehicle.location] ?? 0) + 1
  }

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Locations & showroom"
        title="Find the right cars, closer to you."
        description="Compare inventory areas by distance, see how many published cars are available in each district, and get directions to our Kampala showroom. Location is optional and checked only when you ask."
        breadcrumb={{ label: "Locations", href: "/showrooms" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#location-finder" className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]"><MapPin size={16} aria-hidden="true" /> Find nearby cars</a>
          <a href={dealership.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><Phone size={16} aria-hidden="true" /> Call before travelling</a>
        </div>
      </PageHeader>

      <section id="location-finder" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-12 lg:px-8">
        <LocationFinder inventoryCounts={inventoryCounts} />
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-[1280px] items-start gap-8 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Plan your visit</p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Kampala showroom details.</h2>
            <p className="mt-4 text-sm leading-7 text-[#716977]">A district result is an inventory location, not a second physical showroom. Contact the sales desk to confirm a car is still available and arrange a viewing before you travel.</p>
            <div className="mt-6 space-y-3 text-sm">
              <p className="flex items-start gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><span>{fullAddress}</span></p>
              <p className="flex items-start gap-3"><Clock size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><span>{dealership.hoursSummary}</span></p>
              <p className="flex items-start gap-3"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><span>Demo showroom profile. Confirm the address and opening hours directly with the dealer before visiting.</span></p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={dealership.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white"><Navigation size={15} aria-hidden="true" /> Open directions</a>
              <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold">All contact options</Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#e2d9e5] bg-white">
            <iframe title={`Map showing ${dealership.name} in Kampala`} src={dealership.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[380px] w-full border-0" />
            <p className="p-4 text-xs leading-5 text-[#716977]">The embedded map is supplied by Google and may set Google cookies. The distance tool itself does not load this map or upload your coordinates.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-12 lg:px-8">
        <div className="rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-7">
          <h2 className="font-serif text-2xl">How location privacy works here</h2>
          <p className="mt-3 text-sm leading-7 text-[#716977]">The browser asks your permission before sharing a position. We request one position with up to five minutes of browser-cached accuracy, calculate distances in your browser, and discard the result when you clear it or leave the page. There is no background tracking, location history or location API key.</p>
          <p className="mt-3 text-sm leading-7 text-[#716977]">District fallbacks use approximate district-centre coordinates. Straight-line distance is useful for comparison but does not reflect traffic, roads, border crossings or actual driving time.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

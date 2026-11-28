import { ArrowLeft, BadgeCheck, Fuel, Gauge, MapPin, Settings, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { formatUGX, vehicles } from "@/components/dealership-data"
import { SiteHeader } from "@/components/site-header"
import { whatsappHref } from "@/lib/contact"

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const vehicle = vehicles.find((item) => item.id === Number(id))
  if (!vehicle) notFound()

  const enquiry = whatsappHref(
    `Hello, I'm interested in the ${vehicle.year} ${vehicle.title} listed at ${formatUGX(vehicle.price)}. Please confirm current availability, condition and viewing options. I'd also like to ask about arranging an independent inspection or test drive.`,
  )

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
        <Link href="/inventory" className="inline-flex items-center gap-2 text-sm font-bold text-[#5e5662]"><ArrowLeft size={16} /> Back to cars</Link>
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.3fr_.7fr]">
          <div>
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[#e8e1ea]">
              <img src={vehicle.image} alt={vehicle.title} className="size-full object-cover" />
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                [Gauge, "Mileage", vehicle.mileage],
                [Fuel, "Fuel", vehicle.fuel],
                [Settings, "Transmission", vehicle.transmission],
                [BadgeCheck, "Year", String(vehicle.year)],
                [Gauge, "Engine", vehicle.engineCapacityCc ? `${vehicle.engineCapacityCc.toLocaleString()} cc` : "Not provided"],
                [BadgeCheck, "Seats", vehicle.seatingCapacity ? String(vehicle.seatingCapacity) : "Not provided"],
                [BadgeCheck, "Exterior colour", vehicle.exteriorColor || "Not provided"],
                [BadgeCheck, "Condition", vehicle.condition || "Confirm with seller"],
                [MapPin, "Viewing area", vehicle.location ? `${vehicle.location}, Uganda` : "Confirm with seller"],
              ].map(([Icon, label, value]) => {
                const SpecIcon = Icon as typeof Gauge
                return <div key={label as string} className="flex items-center gap-3 rounded-xl border border-[#e2d9e5] bg-white p-4"><SpecIcon size={18} className="text-[#824882]" /><div><p className="text-xs text-[#716977]">{label as string}</p><p className="mt-1 text-sm font-bold">{value as string}</p></div></div>
              })}
            </div>
          </div>

          <aside className="rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#824882]">{vehicle.category} · {vehicle.year}</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight">{vehicle.title}</h1>
            {vehicle.location && <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#716977]"><MapPin size={15} />{vehicle.location}, Uganda</p>}
            <p className="mt-6 text-2xl font-bold">{formatUGX(vehicle.price)}</p>
            <p className="mt-2 text-xs leading-5 text-[#716977]">Sample listing price. Confirm current price and availability directly with the seller.</p>
            {vehicle.description && <p className="mt-5 text-sm leading-6 text-[#625b67]">{vehicle.description}</p>}
            <a href={enquiry} target="_blank" rel="noreferrer" className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-[#171219] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#6f3a70]">Ask about this car on WhatsApp</a>
            <p className="mt-3 text-center text-xs leading-5 text-[#716977]">Opens a draft message. Choose the recipient and send it in WhatsApp; no booking is recorded on this site.</p>
            <Link href="/finance" className="mt-5 block text-center text-sm font-bold text-[#6f3a70] underline underline-offset-4">Explore finance questions</Link>
            <div className="mt-7 border-t border-[#e8e1ea] pt-6">
              <h2 className="flex items-center gap-2 font-bold"><ShieldCheck size={18} className="text-[#824882]" /> Before you decide</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#625b67]">
                <li>Arrange an independent inspection and test drive where available.</li>
                <li>Review ownership documents and vehicle history with the seller.</li>
                <li>Verify the payee and agreed terms before transferring any money.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}

import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react"
import { dealership, fullAddress } from "@/lib/dealership"
import { whatsappHref } from "@/lib/contact"

export function DealerCard({ vehicleTitle }: { vehicleTitle?: string }) {
  const message = vehicleTitle
    ? `Hello ${dealership.name}, I'd like to arrange a viewing of the ${vehicleTitle}. Please confirm availability and a suitable time.`
    : `Hello ${dealership.name}, I'd like to visit the showroom. Please share directions and a suitable time.`

  return (
    <section className="rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-7" aria-labelledby="dealer-card-heading">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#824882]">Visit us</p>
      <h2 id="dealer-card-heading" className="mt-2 font-serif text-2xl">{dealership.name}, {dealership.address.area}</h2>
      <p className="mt-3 flex items-start gap-2.5 text-sm leading-6 text-[#625b67]">
        <MapPin size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /> {fullAddress}
      </p>
      <a href={dealership.phoneHref} className="mt-3 flex items-center gap-2.5 text-sm font-bold hover:text-[#6f3a70]">
        <Phone size={16} className="text-[#824882]" aria-hidden="true" /> {dealership.phone}
      </a>
      <a href={`mailto:${dealership.salesEmail}`} className="mt-2 flex items-center gap-2.5 break-all text-sm font-bold hover:text-[#6f3a70]">
        <Mail size={16} className="text-[#824882]" aria-hidden="true" /> {dealership.salesEmail}
      </a>

      <div className="mt-5 border-t border-[#eee8f0] pt-4">
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#716977]"><Clock size={14} aria-hidden="true" /> Opening hours</h3>
        <dl className="mt-3 grid gap-1.5 text-sm">
          {dealership.hours.map((day) => (
            <div key={day.day} className="flex justify-between gap-4">
              <dt className="text-[#625b67]">{day.day}</dt>
              <dd className="font-semibold">{day.open && day.close ? `${day.open} – ${day.close}` : "Closed"}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <a href={dealership.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d4cad7] px-4 text-sm font-bold transition hover:bg-[#f6f3f7]">
          <Navigation size={15} aria-hidden="true" /> Directions
        </a>
        <a href={whatsappHref(message)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#171219] px-4 text-sm font-bold text-white transition hover:bg-[#6f3a70]">
          <MessageCircle size={15} aria-hidden="true" /> WhatsApp
        </a>
      </div>
    </section>
  )
}

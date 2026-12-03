import type { Metadata } from "next"
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { WhatsAppEnquiryForm } from "@/components/whatsapp-enquiry-form"
import { dealership, fullAddress } from "@/lib/dealership"
import { whatsappHref } from "@/lib/contact"

export const metadata: Metadata = {
  title: "Contact, opening hours & directions",
  description:
    "Call, WhatsApp, email or visit Orchid Motors on Kira Road, Kampala. Opening hours, department contacts, directions and an enquiry form.",
  alternates: { canonical: "/contact" },
}

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Contact"
        title="Talk to a person, not a chatbot."
        description="Call the showroom, send a WhatsApp message, email the desk or visit in person. Tell us what you are looking for and we will tell you what is actually available."
        breadcrumb={{ label: "Contact", href: "/contact" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href={dealership.phoneHref} className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]"><Phone size={16} /> {dealership.phone}</a>
          <a href={whatsappHref(`Hello ${dealership.name}, I have a question about a car.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><MessageCircle size={16} /> WhatsApp</a>
          <a href={`mailto:${dealership.email}`} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><Mail size={16} /> Email</a>
        </div>
      </PageHeader>

      <section className="mx-auto grid max-w-[1280px] gap-8 px-5 py-12 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
        <div>
          <h2 className="font-serif text-3xl">Showroom details</h2>
          <div className="mt-5 space-y-3">
            <a href={dealership.phoneHref} className="flex items-start gap-3 rounded-xl border border-[#e2d9e5] bg-white p-4 transition hover:border-[#c98bc9]">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]"><Phone size={18} aria-hidden="true" /></span>
              <span><span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">Sales showroom</span><span className="mt-1 block font-bold">{dealership.phone}</span></span>
            </a>
            <a href={whatsappHref(`Hello ${dealership.name}, I have a question about a car.`)} target="_blank" rel="noreferrer" className="flex items-start gap-3 rounded-xl border border-[#e2d9e5] bg-white p-4 transition hover:border-[#c98bc9]">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]"><MessageCircle size={18} aria-hidden="true" /></span>
              <span><span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">WhatsApp</span><span className="mt-1 block font-bold">Message the sales desk</span></span>
            </a>
            <a href={`mailto:${dealership.salesEmail}`} className="flex items-start gap-3 rounded-xl border border-[#e2d9e5] bg-white p-4 transition hover:border-[#c98bc9]">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]"><Mail size={18} aria-hidden="true" /></span>
              <span className="min-w-0"><span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">Email</span><span className="mt-1 block break-all font-bold">{dealership.salesEmail}</span></span>
            </a>
            <div className="flex items-start gap-3 rounded-xl border border-[#e2d9e5] bg-white p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]"><MapPin size={18} aria-hidden="true" /></span>
              <div>
                <span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#716977]">Showroom</span>
                <span className="mt-1 block font-bold">{fullAddress}</span>
                <a href={dealership.mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#6f3a70] underline underline-offset-4"><Navigation size={13} /> Get directions</a>
              </div>
            </div>
            <div className="rounded-xl border border-[#e2d9e5] bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#716977]"><Clock size={14} aria-hidden="true" /> Opening hours</p>
              <dl className="mt-3 grid gap-1.5 text-sm">
                {dealership.hours.map((day) => (
                  <div key={day.day} className="flex justify-between gap-4">
                    <dt className="text-[#625b67]">{day.day}</dt>
                    <dd className="font-semibold">{day.open && day.close ? `${day.open} – ${day.close}` : "Closed"}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="font-serif text-3xl">Departments</h2>
            <div className="mt-4 grid gap-3">
              {dealership.departments.map((department) => (
                <div key={department.name} className="rounded-xl bg-[#eee8ef] p-4">
                  <p className="font-bold">{department.name}</p>
                  <p className="mt-1 text-xs leading-5 text-[#625b67]">{department.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <a href={department.phoneHref} className="font-bold">{department.phone}</a>
                    <a href={`mailto:${department.email}`} className="break-all text-[#625b67] underline underline-offset-2">{department.email}</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-serif text-3xl">Send an enquiry</h2>
          <p className="mt-2 text-sm leading-6 text-[#716977]">Choose a topic and the message opens in WhatsApp with your details filled in, ready for you to review and send.</p>
          <div className="mt-5"><WhatsAppEnquiryForm kind="general" /></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 pb-14 lg:px-8" aria-labelledby="map-heading">
        <h2 id="map-heading" className="mb-4 font-serif text-3xl">Find the showroom</h2>
        <div className="overflow-hidden rounded-2xl border border-[#e2d9e5] bg-white">
          <iframe
            title={`Map showing ${dealership.name} on Kira Road, Kampala`}
            src={dealership.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[380px] w-full border-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <p className="text-[#625b67]">{fullAddress}</p>
            <a href={dealership.mapsUrl} target="_blank" rel="noreferrer" className="font-bold underline decoration-[#c98bc9] underline-offset-4">Open in Google Maps</a>
          </div>
        </div>
        <p className="mt-3 text-xs text-[#716977]">The map is provided by Google. Loading it may set Google cookies — see our <a href="/cookies" className="underline underline-offset-2">cookie notice</a>.</p>
      </section>

      <SiteFooter />
    </main>
  )
}

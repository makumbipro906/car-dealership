import type { Metadata } from "next"
import { ArrowRight, CalendarCheck, CheckCircle2, Clock, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { WhatsAppEnquiryForm } from "@/components/whatsapp-enquiry-form"
import { dealership, fullAddress } from "@/lib/dealership"
import { ownershipSteps, servicePackages } from "@/lib/content"

export const metadata: Metadata = {
  title: "Servicing, repairs & inspections in Kampala",
  description:
    "Book car servicing, diagnostics, brakes, tyres and pre-purchase inspections at Orchid Motors in Kampala. Written estimates before work starts.",
  alternates: { canonical: "/service" },
}

export default function ServicePage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Service & repairs"
        title="Keep it running properly."
        description="Servicing, diagnostics and inspections for the car you bought from us — and for the one you are thinking of buying elsewhere. Book a slot and get a written estimate before any work starts."
        breadcrumb={{ label: "Servicing", href: "/service" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#book" className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]">Book a service <ArrowRight size={16} /></a>
          <a href={dealership.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><Phone size={16} /> {dealership.phone}</a>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-14 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Workshop menu</p>
          <h2 className="mt-2 font-serif text-4xl">What we do</h2>
          <p className="mt-3 text-sm leading-7 text-[#716977]">Final pricing depends on the model, parts and what we find. You approve a written estimate before work begins.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {servicePackages.map((service) => (
            <article key={service.name} className="rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-serif text-2xl">{service.name}</h3>
                <Wrench size={20} className="shrink-0 text-[#824882]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm leading-6 text-[#716977]">{service.summary}</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-[#625b67]"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /> {item}</li>
                ))}
              </ul>
              <p className="mt-4 border-t border-[#eee8f0] pt-3 text-xs text-[#716977]">Best for: {service.bestFor}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <h2 className="font-serif text-4xl">How a visit works</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ownershipSteps.map((step, index) => (
              <article key={step.title} className="rounded-xl border border-[#e2d9e5] p-5">
                <p className="font-serif text-2xl text-[#9e579e]">0{index + 1}</p>
                <h3 className="mt-4 font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#716977]">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="book" className="mx-auto grid max-w-[1280px] scroll-mt-24 gap-10 px-5 py-14 lg:grid-cols-[.85fr_1.15fr] lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Book</p>
          <h2 className="mt-2 font-serif text-4xl">Request a workshop slot.</h2>
          <p className="mt-3 text-sm leading-7 text-[#716977]">Send the vehicle details, the service you need and a preferred date. The workshop will confirm the slot and an estimate. Nothing is booked until you hear back.</p>

          <div className="mt-6 space-y-3 rounded-2xl border border-[#e2d9e5] bg-white p-5 text-sm leading-6 text-[#625b67]">
            <p className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /> {fullAddress}</p>
            <p className="flex items-start gap-2.5"><Clock size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /> {dealership.hoursSummary}</p>
            <p className="flex items-start gap-2.5"><Phone size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /> <a href={dealership.phoneHref} className="font-bold text-[#171219]">{dealership.phone}</a></p>
          </div>

          <div className="mt-5 flex gap-3 rounded-xl bg-[#eee8ef] p-4 text-sm leading-6 text-[#625b67]">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" />
            <p>Ask about collection, waiting arrangements and parts availability when you book. We will tell you if a job needs the car overnight.</p>
          </div>
          <Link href="/warranty" className="mt-5 inline-flex items-center gap-2 text-sm font-bold">Warranty &amp; aftercare <ArrowRight size={15} /></Link>
        </div>
        <div>
          <WhatsAppEnquiryForm kind="service" />
          <p className="mt-4 flex items-center gap-2 text-xs text-[#716977]"><CalendarCheck size={14} aria-hidden="true" /> Prefer to call? The workshop line is {dealership.departments[2]?.phone}.</p>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}

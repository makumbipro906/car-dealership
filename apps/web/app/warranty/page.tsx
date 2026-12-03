import type { Metadata } from "next"
import { ArrowRight, BadgeCheck, CheckCircle2, ClipboardCheck, Clock, Phone, ShieldCheck, XCircle, Wrench } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { FaqList } from "@/components/faq-list"
import { dealership } from "@/lib/dealership"
import { faqs } from "@/lib/content"

export const metadata: Metadata = {
  title: "Warranty, returns & aftercare",
  description:
    "How Orchid Motors warranty cover, claims and aftercare work — what is covered, what is not, and how to book a repair in Kampala.",
  alternates: { canonical: "/warranty" },
}

const covered = [
  { title: "Engine & gearbox", copy: "Internally lubricated components listed on your warranty schedule, subject to the claim limit and terms." },
  { title: "Electrical systems", copy: "Factory electrical components such as alternators, starters and sensors, as set out in the written terms." },
  { title: "Cooling & fuel", copy: "Water pump, radiator, fuel pump and related parts where the schedule includes them." },
  { title: "Diagnosis support", copy: "We will diagnose a reported fault and tell you whether it falls inside the warranty before charging you." },
]

const notCovered = [
  "Routine servicing, consumables and wear items such as brake pads, tyres, filters and wipers.",
  "Accident damage, misuse, overheating caused by neglect, or repairs carried out by an unauthorised workshop.",
  "Modifications, non-standard parts and damage from using the wrong fuel or fluids.",
  "Any item outside the age, mileage or claim limits printed in your warranty schedule.",
]

const claims = [
  { title: "Tell us what happened", copy: "Call the workshop or send a message with the registration, mileage and a description of the fault." },
  { title: "Diagnosis", copy: "We inspect the car and confirm the cause. You get an estimate and a clear answer on whether it is covered." },
  { title: "Approval", copy: "Where cover applies, we agree the repair with the warranty provider before starting work." },
  { title: "Repair & record", copy: "The repair is carried out, recorded in your file and explained when you collect the car." },
]

export default function WarrantyPage() {
  const warrantyFaqs = faqs.filter((faq) => faq.topic === "Ownership" || faq.topic === "Condition")

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Warranty & aftercare"
        title="Cover you can actually read."
        description="Warranty terms depend on the individual car. Before you buy, the sales desk gives you the schedule in writing: what is covered, the claim limit and how to claim. Your statutory rights apply on top of that cover."
        breadcrumb={{ label: "Warranty", href: "/warranty" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href={dealership.phoneHref} className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]"><Phone size={16} /> Talk to the workshop</a>
          <Link href="/service" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white">Book a service <ArrowRight size={16} /></Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]"><ShieldCheck size={15} aria-hidden="true" /> Included</p>
            <h2 className="mt-2 font-serif text-4xl">What the warranty covers</h2>
            <p className="mt-3 text-sm leading-7 text-[#716977]">The schedule that comes with your car is the authoritative document. This page explains the shape of the cover, not the exact limits.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {covered.map((item) => (
                <article key={item.title} className="rounded-xl border border-[#e2d9e5] bg-white p-5">
                  <BadgeCheck size={19} className="text-[#824882]" aria-hidden="true" />
                  <h3 className="mt-3 font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#716977]">{item.copy}</p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]"><XCircle size={15} aria-hidden="true" /> Excluded</p>
            <h2 className="mt-2 font-serif text-4xl">What is not covered</h2>
            <p className="mt-3 text-sm leading-7 text-[#716977]">Every warranty has exclusions. Ask about anything that matters to you before you sign.</p>
            <ul className="mt-6 space-y-3 rounded-2xl border border-[#e2d9e5] bg-white p-5">
              {notCovered.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-[#625b67]"><XCircle size={15} className="mt-1 shrink-0 text-[#a56b6b]" aria-hidden="true" /> {item}</li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl bg-[#eee8ef] p-5 text-sm leading-6 text-[#625b67]">
              <p className="font-bold text-[#171219]">Warranty is not a substitute for servicing</p>
              <p className="mt-2">Keep to the service schedule and keep the records. A missed service can affect a claim. The workshop sends a reminder before the next one is due.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Claims</p>
          <h2 className="mt-2 font-serif text-4xl">If something goes wrong</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {claims.map((step, index) => (
              <article key={step.title} className="rounded-xl border border-[#e2d9e5] p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]"><ClipboardCheck size={17} aria-hidden="true" /></span>
                  <span className="font-serif text-2xl text-[#9e579e]">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#716977]">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Aftercare</p>
          <h2 className="mt-2 font-serif text-4xl">We stay involved after handover.</h2>
          <div className="mt-6 grid gap-3">
            {[
              [Clock, "Service reminders", "We note the next service date and mileage so you are not caught out."],
              [Wrench, "Parts and repairs", "Genuine and quality aftermarket parts, with the old part available to inspect on request."],
              [CheckCircle2, "Trade-up later", "When you are ready for the next car, we can appraise the one you bought from us."],
            ].map(([Icon, title, copy]) => {
              const ItemIcon = Icon as typeof Clock
              return (
                <article key={title as string} className="flex gap-3 rounded-xl border border-[#e2d9e5] bg-white p-5">
                  <ItemIcon size={19} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" />
                  <div><h3 className="font-bold">{title as string}</h3><p className="mt-1 text-sm leading-6 text-[#716977]">{copy as string}</p></div>
                </article>
              )
            })}
          </div>
          <Link href="/sell-your-car" className="mt-6 inline-flex items-center gap-2 text-sm font-bold">Value your current car <ArrowRight size={16} /></Link>
        </div>
        <div>
          <h2 className="font-serif text-4xl">Warranty questions</h2>
          <div className="mt-6"><FaqList items={warrantyFaqs} /></div>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}

import type { Metadata } from "next"
import { ArrowRight, BadgeCheck, Clock, Compass, MapPin, Phone, ShieldCheck, Users, Wallet } from "lucide-react"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PageHeader } from "@/components/page-header"
import { dealership, fullAddress } from "@/lib/dealership"

export const metadata: Metadata = {
  title: "About our Kampala car dealership",
  description:
    "Who Orchid Motors is, how we inspect and describe cars, and what to expect when you visit our showroom on Kira Road, Kampala.",
  alternates: { canonical: "/about" },
}

const principles = [
  { icon: Compass, title: "Show the real car", copy: "Clear photos, honest descriptions and a price you can see before you call. If something is not right with a car, we say so." },
  { icon: ShieldCheck, title: "Let you check", copy: "You can bring your own mechanic, ask for the inspection findings and take your time over the documents." },
  { icon: Wallet, title: "Explain the money", copy: "Price, fees, deposit, term and total repayment are put in writing before you commit to anything." },
  { icon: BadgeCheck, title: "Stay reachable", copy: "The same team answers before and after the sale, including warranty questions and servicing." },
]

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="About Orchid Motors"
        title="A clearer car-buying journey for Uganda."
        description="We are a Kampala dealership built around a simple idea: show people the real car, explain the real cost and let them check before they commit."
        breadcrumb={{ label: "About", href: "/about" }}
      />

      <section className="mx-auto max-w-[1100px] px-5 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <p className="font-serif text-3xl leading-relaxed">Buying a car is a big decision. Useful information, honest conversations and time to check the details should be part of it.</p>
            <div className="mt-6 space-y-4 text-sm leading-7 text-[#625b67]">
              <p>Orchid Motors has been selling and servicing cars in Kampala since {dealership.establishedYear}. We focus on models that suit Ugandan roads and budgets, from compact city cars to family SUVs and work pickups.</p>
              <p>Every retail car goes through a multi-point inspection before it is listed. The findings are available to you, and you are welcome to arrange an independent inspection of your own — we would rather you were sure.</p>
              <p>We also handle part exchange, finance introductions and workshop servicing, so the relationship does not end at handover. The team that answers your first question is the team that answers the last one.</p>
            </div>
          </div>
          <aside className="rounded-2xl border border-[#e2d9e5] bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#824882]">At a glance</p>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><div><dt className="text-xs text-[#716977]">Showroom</dt><dd className="font-bold">{fullAddress}</dd></div></div>
              <div className="flex gap-3"><Clock size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><div><dt className="text-xs text-[#716977]">Open</dt><dd className="font-bold">{dealership.hoursSummary}</dd></div></div>
              <div className="flex gap-3"><Phone size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><div><dt className="text-xs text-[#716977]">Phone</dt><dd className="font-bold"><a href={dealership.phoneHref}>{dealership.phone}</a></dd></div></div>
              <div className="flex gap-3"><Users size={17} className="mt-0.5 shrink-0 text-[#824882]" aria-hidden="true" /><div><dt className="text-xs text-[#716977]">Departments</dt><dd className="font-bold">Sales, finance and workshop</dd></div></div>
            </dl>
            <Link href="/contact" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">Visit us <ArrowRight size={15} /></Link>
          </aside>
        </div>

        <div className="mt-12">
          <h2 className="font-serif text-3xl">How we work</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {principles.map((principle) => {
              const Icon = principle.icon
              return (
                <article key={principle.title} className="rounded-xl border border-[#e2d9e5] bg-white p-5">
                  <Icon size={21} className="text-[#824882]" aria-hidden="true" />
                  <h3 className="mt-4 font-bold">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#716977]">{principle.copy}</p>
                </article>
              )
            })}
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-[#eee8ef] p-6 sm:p-8">
          <h2 className="font-serif text-2xl">Sell your car with Orchid Motors</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#625b67]">Owners can send Orchid Motors a private sale or trade-in request. Our team reviews the vehicle details and contacts you to discuss next steps; a request does not automatically publish a listing. Vehicles marked as samples are illustrative, so confirm live stock and details with our team.</p>
          <Link href="/sell-your-car" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">Tell us about your car <ArrowRight size={16} /></Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/inventory" className="inline-flex items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">Explore cars <ArrowRight size={16} /></Link>
          <Link href="/reviews" className="inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold">Read reviews</Link>
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold">Contact &amp; directions</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

import type { Metadata } from "next"
import { ArrowUpRight, CheckCircle2, FileSearch, Globe2, ReceiptText, SearchCheck } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { ResearchLinkBuilder, VehicleResearchLinks } from "@/components/vehicle-research-links"
import { ugandaVehicleResearchSources } from "@/lib/vehicle-research-sources"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Research a car before buying in Uganda",
  description:
    "Compare car specifications, owner feedback and external Uganda marketplace prices as independent context for Orchid Motors stock.",
  alternates: { canonical: "/vehicle-research" },
}

export default function VehicleResearchPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Independent vehicle research"
        title="A listing is the start of your research."
        description="Use independent specifications, owner reviews, external market listings and official valuation guidance as context. Contact Orchid Motors to confirm stock details and arrange an inspection."
        breadcrumb={{ label: "Vehicle research", href: "/vehicle-research" }}
      >
        <Link href="/inventory" className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]">Browse Orchid Motors stock</Link>
      </PageHeader>

      <section className="mx-auto grid max-w-[1280px] items-start gap-8 px-5 py-12 lg:grid-cols-[1.2fr_.8fr] lg:px-8">
        <div className="space-y-6">
          <ResearchLinkBuilder />
          <VehicleResearchLinks title="the vehicle you are considering" />
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl bg-[#171219] p-5 text-white sm:p-6">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]"><Globe2 size={15} aria-hidden="true" /> Why Carwow?</p>
            <h2 className="mt-3 font-serif text-2xl">Useful context, not a Uganda price.</h2>
            <p className="mt-3 text-sm leading-6 text-white/70">Carwow can help you compare specifications, equipment and owner reviews in the UK. Its prices and dealer offers are in a different market and exclude Uganda import taxes, freight and local costs.</p>
            <p className="mt-3 text-sm leading-6 text-white/70">Model names and trim content vary by country and year. Match engine, drivetrain, seats and equipment rather than relying on the badge alone.</p>
          </div>
          <div className="rounded-2xl border border-[#e2d9e5] bg-white p-5">
            <h2 className="font-serif text-2xl">Compare the same thing.</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#716977]">
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-[#824882]" aria-hidden="true" /> Exact manufacture year and import eligibility.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-[#824882]" aria-hidden="true" /> Engine, fuel, transmission and drivetrain.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-[#824882]" aria-hidden="true" /> Mileage, service history and known repairs.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-[#824882]" aria-hidden="true" /> Seats, body style and equipment level.</li>
              <li className="flex gap-2"><CheckCircle2 size={15} className="mt-1 shrink-0 text-[#824882]" aria-hidden="true" /> Asking price versus realistic landed cost.</li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9e579e]">Uganda-specific sources</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Local market and official context.</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ugandaVehicleResearchSources.map((source) => (
              <a key={source.href} href={source.href} target="_blank" rel="noreferrer" className="group rounded-xl border border-[#e2d9e5] p-5 transition hover:border-[#c98bc9] hover:shadow-md">
                <span className="flex items-center justify-between gap-3"><span className="text-sm font-bold">{source.label}</span><ArrowUpRight size={16} className="shrink-0 text-[#824882] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" /></span>
                <span className="mt-3 block text-sm leading-6 text-[#716977]">{source.description}</span>
              </a>
            ))}
            <Link href="/import-tax-calculator" className="rounded-xl border border-[#d8c5da] bg-[#fbf7fb] p-5 transition hover:border-[#c98bc9] hover:shadow-md">
              <span className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm font-bold"><ReceiptText size={16} className="text-[#824882]" aria-hidden="true" /> Uganda import calculator</span><ArrowUpRight size={16} className="shrink-0 text-[#824882]" aria-hidden="true" /></span>
              <span className="mt-3 block text-sm leading-6 text-[#716977]">Turn an overseas value into a transparent, dated landed-cost estimate.</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-14 lg:px-8">
        <div className="grid items-start gap-7 rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-8 lg:grid-cols-[.75fr_1.25fr]">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#824882]"><SearchCheck size={15} aria-hidden="true" /> Before money changes hands</p>
            <h2 className="mt-3 font-serif text-3xl">Research does not replace inspection.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              [FileSearch, "Check the documents", "Match chassis and engine numbers, ownership, import records and service history."],
              [SearchCheck, "Inspect the actual car", "Use a qualified independent mechanic and a safe test drive, not photos alone."],
              [CheckCircle2, "Confirm with Orchid Motors", "Ask our team to verify the vehicle details, payment instructions and written terms before paying."],
            ].map(([Icon, title, copy]) => {
              const StepIcon = Icon as typeof FileSearch
              return <article key={title as string}><StepIcon size={21} className="text-[#824882]" aria-hidden="true" /><h3 className="mt-3 text-sm font-bold">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#716977]">{copy as string}</p></article>
            })}
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

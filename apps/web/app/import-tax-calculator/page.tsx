import type { Metadata } from "next"
import { ArrowRight, BadgeDollarSign, Calculator, CarFront, FileCheck2, MapPin } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { VehicleImportTaxCalculator } from "@/components/vehicle-import-tax"

export const metadata: Metadata = {
  title: "Uganda vehicle import tax & landed-cost calculator",
  description:
    "Estimate Uganda vehicle import duty, VAT, withholding tax, environmental levy, declaration fees and landed cost from vehicle value, age, class and goods-vehicle weight. Transparent assumptions, not a URA assessment.",
  alternates: { canonical: "/import-tax-calculator" },
}

export default function ImportTaxCalculatorPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Uganda buyer tools"
        title="Know the import charges before you commit."
        description="Estimate the difference between a car's overseas value and a realistic landed cost in Uganda. The calculator shows every assumption and leaves special duties for a confirmed assessment."
        breadcrumb={{ label: "Import tax calculator", href: "/import-tax-calculator" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#calculator" className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]"><Calculator size={16} aria-hidden="true" /> Open calculator</a>
          <Link href="/showrooms" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><MapPin size={16} aria-hidden="true" /> Find cars near you</Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-12 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [FileCheck2, "1. Start with CIF", "Use FOB plus international freight and insurance. A seller's Uganda retail price is not a customs value."],
            [CarFront, "2. Match the vehicle", "Manufacture year, vehicle class and goods-vehicle weight affect age eligibility and the environmental levy."],
            [BadgeDollarSign, "3. Confirm the gaps", "URA valuation, tariff classification, excise, exemptions and local charges need a clearing agent or official assessment."],
          ].map(([Icon, title, copy]) => {
            const StepIcon = Icon as typeof Calculator
            return <article key={title as string} className="rounded-xl border border-[#e2d9e5] bg-white p-5"><StepIcon size={21} className="text-[#824882]" aria-hidden="true" /><h2 className="mt-4 font-bold">{title as string}</h2><p className="mt-2 text-sm leading-6 text-[#716977]">{copy as string}</p></article>
          })}
        </div>

        <div id="calculator" className="mt-8 grid items-start gap-8 lg:grid-cols-[1.35fr_.65fr]">
          <VehicleImportTaxCalculator />
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#e2d9e5] bg-white p-5">
              <h2 className="font-serif text-2xl">When to use it</h2>
              <p className="mt-3 text-sm leading-6 text-[#716977]">Use this when comparing an overseas purchase, foreign-used listing or import quote with cars already available in Uganda. For a local resale, use the agreed purchase price plus transfer and ownership checks instead.</p>
            </div>
            <div className="rounded-2xl bg-[#eee5ef] p-5">
              <h2 className="font-serif text-2xl">Age is measured from manufacture.</h2>
              <p className="mt-3 text-sm leading-6 text-[#625b67]">First registration and model year can differ from the manufacture date. URA guidance disallows passenger vehicles, motorcycles and goods vehicles under 4,000 kg over 15 years old, while goods vehicles of 4,000 kg or more may be allowed. This calculator does not estimate those older heavy-goods cases; confirm eligibility and charges directly with URA or a licensed clearing agent. Verify the exact manufacture month near an age cutoff.</p>
            </div>
            <div className="rounded-2xl border border-[#e2d9e5] bg-white p-5">
              <h2 className="font-serif text-2xl">Before paying a deposit</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-[#716977]">
                <li>Ask for the invoice, valuation basis and itemised CIF.</li>
                <li>Confirm tariff code, duty rate, excise and exemptions in writing.</li>
                <li>Ask for a full clearance quote including port and local fees.</li>
                <li>Keep a contingency for valuation changes, repairs and delays.</li>
              </ul>
              <Link href="/vehicle-research" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#6f3a70]">Research the vehicle <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <h2 className="font-serif text-3xl">A planning estimate, not a clearance decision.</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#716977]">Tax rules, exchange rates and vehicle classifications change. This tool uses a dated set of assumptions and does not connect to URA systems. Only the relevant authority and your appointed clearing agent can confirm the assessment and amount payable.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

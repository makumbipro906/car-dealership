import { ArrowRight, BadgeCheck, Banknote, Calculator, FileCheck2, Gauge, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

const guides = [
  {
    id: "inspection",
    icon: Gauge,
    title: "Inspecting a used car",
    intro: "A seller’s description is only a starting point. Plan a viewing in daylight, take your time and arrange an independent inspection if you can.",
    points: [
      "Check the body panels, glass, tyres, lights and interior for wear or damage.",
      "Ask for a cold start and take a test drive with the owner’s permission.",
      "Have a qualified mechanic inspect the engine, transmission, suspension and signs of previous repairs.",
      "Compare the displayed mileage with service records and the vehicle’s overall condition.",
    ],
  },
  {
    id: "paperwork",
    icon: FileCheck2,
    title: "Documents and ownership",
    intro: "Before paying, make sure the person selling the vehicle can lawfully transfer it and that the paperwork matches the car.",
    points: [
      "Compare the registration and chassis/VIN details on the vehicle with its documents.",
      "Ask to review ownership and import or tax documents that apply to the vehicle.",
      "Verify records with the relevant Ugandan authority or a qualified professional if anything is unclear.",
      "Write down the agreed price, known condition issues, handover date and what is included.",
    ],
  },
  {
    id: "payment",
    icon: Banknote,
    title: "Paying with confidence",
    intro: "Use a payment method you understand and independently verify the recipient. This site does not collect deposits or process transactions.",
    points: [
      "Confirm the seller’s identity, payee name and account or mobile-money details directly.",
      "For bank transfer, MTN MoMo or Airtel Money, double-check the recipient before confirming.",
      "Never share a PIN, password or one-time code with a seller or intermediary.",
      "Keep proof of payment and wait for confirmation of funds and documents before handover.",
    ],
  },
  {
    id: "import-tax",
    icon: Calculator,
    title: "Uganda import taxes and landed cost",
    intro: "An overseas price is only one part of the cost of importing a vehicle. Use a transparent estimate, then confirm the assessment with URA and your clearing agent.",
    points: [
      "Build CIF from the vehicle value at origin, international freight and insurance.",
      "Check the manufacture date against Uganda's current age restriction and environmental-levy bands.",
      "Confirm the tariff classification, excise, exemptions and VAT treatment for the exact vehicle.",
      "Budget separately for port handling, registration, insurance, repairs and delivery.",
    ],
  },
  {
    id: "finance",
    icon: ShieldCheck,
    title: "Questions about vehicle finance",
    intro: "A monthly instalment alone does not tell you what a vehicle will cost. Ask for the full terms in writing before agreeing.",
    points: [
      "Confirm the lender or provider and who is responsible for making the credit decision.",
      "Ask about the deposit, interest, fees, repayment schedule and total amount payable.",
      "Check what documents are required and whether early repayment or late fees apply.",
      "Compare the written offer with your budget and get independent advice if you need it.",
    ],
  },
]

export default function GuidesPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">Uganda car-buying guides</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Know what to check. Buy with confidence.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">Practical questions for inspecting, verifying and paying for a car. These guides are general information, not legal or financial advice.</p>
        </div>
      </section>
      <nav aria-label="Guide contents" className="sticky top-[76px] z-20 border-b border-[#e2d9e5] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] gap-5 overflow-x-auto px-5 py-4 text-sm font-bold lg:px-8">
          {guides.map((guide) => <a key={guide.id} href={`#${guide.id}`} className="shrink-0 text-[#6f3a70] underline-offset-4 hover:underline">{guide.title}</a>)}
        </div>
      </nav>
      <section className="mx-auto max-w-[1000px] space-y-5 px-5 py-12 lg:px-8">
        {guides.map((guide) => {
          const GuideIcon = guide.icon
          return (
            <article id={guide.id} key={guide.id} className="scroll-mt-36 rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-8">
              <GuideIcon size={24} className="text-[#824882]" />
              <h2 className="mt-4 font-serif text-3xl">{guide.title}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#716977]">{guide.intro}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {guide.points.map((point) => <li key={point} className="flex gap-3 text-sm leading-6 text-[#514a55]"><BadgeCheck size={17} className="mt-1 shrink-0 text-[#824882]" />{point}</li>)}
              </ul>
            </article>
          )
        })}
      </section>
      <section className="bg-[#eee8ef] py-12">
        <div className="mx-auto flex max-w-[1000px] flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div><h2 className="font-serif text-3xl">Ready to explore?</h2><p className="mt-2 text-sm text-[#716977]">Compare cars, or talk through a trade-in or finance question.</p></div>
          <div className="flex flex-wrap gap-3"><Link href="/inventory" className="rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">Browse cars</Link><Link href="/import-tax-calculator" className="inline-flex items-center gap-2 rounded-full border border-[#bcaebe] px-5 py-3 text-sm font-bold">Import tax calculator <ArrowRight size={15} /></Link><Link href="/finance" className="inline-flex items-center gap-2 rounded-full border border-[#bcaebe] px-5 py-3 text-sm font-bold">Finance options <ArrowRight size={15} /></Link></div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

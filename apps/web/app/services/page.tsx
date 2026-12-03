import { ArrowRight, CalendarCheck, CarFront, CheckCircle2, Search, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

const steps = [
  [Search, "Shortlist", "Browse Orchid Motors vehicles by make, body style, price and location."],
  [CalendarCheck, "Ask and arrange", "Contact Orchid Motors to confirm availability, arrange a viewing and ask about a test drive."],
  [ShieldCheck, "Inspect and verify", "Arrange an independent inspection and review the vehicle’s ownership documents before committing."],
  [CheckCircle2, "Agree the details", "Confirm the total price, payment details, documents and handover terms with Orchid Motors in writing."],
]

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">A clear way forward</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">From first search to handover.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">Orchid Motors helps make the steps easier to navigate. You stay in control of every conversation, inspection, payment and decision.</p>
        </div>
      </section>
      <section className="mx-auto max-w-[1100px] px-5 py-14 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          {steps.map(([Icon, title, copy], index) => {
            const StepIcon = Icon as typeof Search
            return <article key={title as string} className="rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-8"><div className="flex items-center justify-between"><StepIcon size={24} className="text-[#824882]" /><span className="font-serif text-2xl text-[#9e579e]">0{index + 1}</span></div><h2 className="mt-8 font-serif text-2xl">{title as string}</h2><p className="mt-3 text-sm leading-7 text-[#716977]">{copy as string}</p></article>
          })}
        </div>
        <div className="mt-6 grid gap-5 rounded-2xl bg-[#eee8ef] p-6 sm:grid-cols-2 sm:p-8">
          <div className="flex gap-3"><CarFront size={20} className="mt-1 shrink-0 text-[#824882]" /><div><h2 className="font-bold">Sell or trade in</h2><p className="mt-2 text-sm leading-6 text-[#716977]">Send Orchid Motors your vehicle details for a private appraisal. No automated valuation or public listing is created.</p><Link href="/sell-your-car" className="mt-3 inline-flex items-center gap-2 text-sm font-bold">Sell your car with us <ArrowRight size={15} /></Link></div></div>
          <div className="flex gap-3"><ShieldCheck size={20} className="mt-1 shrink-0 text-[#824882]" /><div><h2 className="font-bold">Finance and payment questions</h2><p className="mt-2 text-sm leading-6 text-[#716977]">Discuss finance options with Orchid Motors or a finance provider. No lender approval, payment or finance offer is handled on this site.</p><Link href="/finance" className="mt-3 inline-flex items-center gap-2 text-sm font-bold">Explore finance questions <ArrowRight size={15} /></Link></div></div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

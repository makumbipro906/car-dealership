import { ArrowRight, Compass, ShieldCheck, Wallet } from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="bg-[#171219] px-5 py-16 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-[1280px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#dbaedb]">About Orchid Motors</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">A clearer car-buying journey for Uganda.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">A straightforward place to explore vehicles, prepare better questions and take the next step on your terms.</p>
        </div>
      </section>
      <section className="mx-auto max-w-[1000px] px-5 py-14 lg:px-8">
        <p className="max-w-3xl font-serif text-3xl leading-relaxed">Buying a car is a big decision. Useful information, honest conversations and time to check the details should be part of it.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            [Compass, "Explore", "Search by the things that matter: make, type, budget and location."],
            [ShieldCheck, "Check", "Make room for an independent inspection and careful document checks."],
            [Wallet, "Decide", "Understand the price, payment recipient and written terms before you commit."],
          ].map(([Icon, title, copy]) => {
            const AboutIcon = Icon as typeof Compass
            return <article key={title as string} className="rounded-xl border border-[#e2d9e5] bg-white p-5"><AboutIcon size={22} className="text-[#824882]" /><h2 className="mt-5 font-bold">{title as string}</h2><p className="mt-2 text-sm leading-6 text-[#716977]">{copy as string}</p></article>
          })}
        </div>
        <div className="mt-8 rounded-xl bg-[#eee8ef] p-6 text-sm leading-6 text-[#625b67]">
          <h2 className="font-bold text-[#171219]">About this catalogue</h2>
          <p className="mt-2">The current vehicle entries and contact setup are demonstration content. Prices, availability, locations and seller details must be confirmed before purchase. This website does not process payments, bookings, valuations or loan applications.</p>
        </div>
        <Link href="/inventory" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#171219] px-5 py-3 text-sm font-bold text-white">Explore cars <ArrowRight size={16} /></Link>
      </section>
      <SiteFooter />
    </main>
  )
}

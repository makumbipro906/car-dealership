import { ArrowRight, CarFront, Search } from "lucide-react"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

const quickLinks: Array<[string, string]> = [
  ["Sell or trade", "/sell-your-car"],
  ["Finance options", "/finance"],
  ["Book a service", "/service"],
]

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <section className="mx-auto flex max-w-[900px] flex-col items-start px-5 py-24 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9e579e]">404 — page not found</p>
        <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-7xl">That one has left the forecourt.</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#716977]">
          The page you were looking for may have moved, or the car may have sold. Try the inventory, or tell us what you are looking for and we will check what is available.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/inventory" className="inline-flex items-center gap-2 rounded-full bg-[#171219] px-6 py-3 text-sm font-bold text-white">
            <CarFront size={16} aria-hidden="true" /> Browse cars <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-6 py-3 text-sm font-bold">
            <Search size={16} aria-hidden="true" /> Ask the showroom
          </Link>
        </div>
        <div className="mt-12 grid w-full gap-3 sm:grid-cols-3">
          {quickLinks.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-xl border border-[#e2d9e5] bg-white p-5 text-sm font-bold transition hover:border-[#c98bc9]">{label}</Link>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

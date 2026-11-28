"use client"

import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BookOpen,
  CarFront,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"
import { VehicleCard } from "./vehicle-card"
import { BrandSection } from "./brand-section"
import { CategorySection } from "./category-section"
import { ugandanLocations, vehicleCategories, vehicles } from "./dealership-data"

const buyingGuides = [
  { title: "Inspecting a used car", copy: "A practical checklist for the viewing, test drive and independent inspection.", href: "/guides#inspection" },
  { title: "Documents to check", copy: "Questions to ask about ownership, registration and the vehicle’s history.", href: "/guides#paperwork" },
  { title: "Paying with confidence", copy: "Simple checks before you transfer money or use mobile money.", href: "/guides#payment" },
]

export function DealershipHome() {
  const router = useRouter()
  const [make, setMake] = useState("")
  const [body, setBody] = useState("")
  const [condition, setCondition] = useState("")
  const [location, setLocation] = useState("")
  const [price, setPrice] = useState("")
  const [query, setQuery] = useState("")

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (make) params.set("brand", make)
    if (body) params.set("category", body)
    if (condition) params.set("condition", condition)
    if (location) params.set("location", location)
    if (price) params.set("price", price)
    if (query.trim()) params.set("q", query.trim())
    router.push(`/inventory${params.size ? `?${params.toString()}` : ""}`)
  }

  const makes = Array.from(new Set(vehicles.map((vehicle) => vehicle.brand))).sort()
  const categories = vehicleCategories.filter((category) =>
    vehicles.some((vehicle) => vehicle.primaryCategory === category.slug || vehicle.categories.includes(category.slug)),
  )

  return (
    <main className="overflow-hidden bg-[#f6f3f7] text-[#171219]">
      <SiteHeader />

      <section className="relative min-h-[620px] pt-[76px] text-white">
        <img
          src="https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=2200&q=90"
          alt="Car on an open road"
          className="absolute inset-0 size-full object-cover object-[58%_center]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,18,25,.94)_0%,rgba(23,18,25,.72)_46%,rgba(23,18,25,.1)_100%)]" />
        <div className="relative mx-auto flex min-h-[544px] max-w-[1280px] items-center px-5 pb-20 pt-10 lg:px-8">
          <div className="max-w-[680px]">
            <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.23em] text-[#e2bce2]">
              <span className="h-px w-9 bg-[#c98bc9]" /> A better way to buy in Uganda
            </p>
            <h1 className="font-serif text-[54px] leading-[0.98] tracking-[-0.035em] sm:text-[72px] lg:text-[88px]">
              Find a car that fits <em className="font-normal text-[#dbaedb]">your life.</em>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Compare the cars you’re considering, ask the right questions and arrange your next step directly with the seller.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/inventory" className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-6 py-4 text-sm font-bold text-[#171219] transition hover:bg-[#ddaedb]">
                Browse cars <ArrowRight size={17} />
              </Link>
              <Link href="/sell-your-car" className="rounded-full border border-white/40 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10">
                Sell or trade my car
              </Link>
            </div>
            <p className="mt-6 text-xs text-white/60">Prices are shown in UGX. Confirm availability, condition and final terms with the seller.</p>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-16 max-w-[1240px] px-5 lg:px-8">
        <form onSubmit={search} className="rounded-2xl border border-[#e5dce7] bg-white p-4 shadow-[0_24px_60px_rgba(23,18,25,.16)] sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9e579e]">Start your search</p>
              <h2 className="mt-1 font-serif text-2xl">What are you looking for?</h2>
            </div>
            <Link href="/inventory" className="text-sm font-bold text-[#6f3a70] underline underline-offset-4">Browse all cars</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1fr_auto]">
            <label className="min-w-0 text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">
              Make or model
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="e.g. Land Cruiser" className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] px-3 text-sm font-medium normal-case tracking-normal text-[#171219] outline-[#c98bc9]" />
            </label>
            <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">
              Make
              <select value={make} onChange={(event) => setMake(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium normal-case tracking-normal text-[#171219] outline-[#c98bc9]">
                <option value="">Any make</option>
                {makes.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">
              Body style
              <select value={body} onChange={(event) => setBody(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium normal-case tracking-normal text-[#171219] outline-[#c98bc9]">
                <option value="">Any type</option>
                {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </label>
            <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">
              Condition
              <select value={condition} onChange={(event) => setCondition(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium normal-case tracking-normal text-[#171219] outline-[#c98bc9]">
                <option value="">Any condition</option>
                <option value="New">New</option>
                <option value="Foreign used">Foreign used</option>
                <option value="Locally used">Locally used</option>
              </select>
            </label>
            <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">
              Area
              <select value={location} onChange={(event) => setLocation(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium normal-case tracking-normal text-[#171219] outline-[#c98bc9]">
                <option value="">Anywhere in Uganda</option>
                {ugandanLocations.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#716977]">
              Budget
              <select value={price} onChange={(event) => setPrice(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium normal-case tracking-normal text-[#171219] outline-[#c98bc9]">
                <option value="">Any budget</option>
                <option value="under-30m">Under UGX 30M</option>
                <option value="30m-60m">UGX 30M–60M</option>
                <option value="60m-120m">UGX 60M–120M</option>
                <option value="120m-plus">UGX 120M+</option>
              </select>
            </label>
            <button type="submit" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70] sm:col-span-2 lg:col-span-1">
              <Search size={16} /> Search
            </button>
          </div>
        </form>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [ShieldCheck, "Check before you commit", "Arrange an independent inspection and verify the vehicle’s documents before making payment."],
            [MapPin, "Search around Uganda", "Filter by area when a seller has provided a location, or ask about viewing options."],
            [MessageCircle, "Talk directly", "Your enquiry opens a WhatsApp draft. Review it and choose a recipient before sending."],
          ].map(([Icon, title, copy]) => {
            const FeatureIcon = Icon as typeof ShieldCheck
            return (
              <article key={title as string} className="flex gap-4 rounded-xl border border-[#e2d9e5] bg-white p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]"><FeatureIcon size={20} /></span>
                <div><h3 className="font-bold">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#716977]">{copy as string}</p></div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">Browse the collection</p>
              <h2 className="font-serif text-4xl sm:text-5xl">Cars to get you started.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#716977]">This catalogue uses sample listings. Ask the seller to confirm current availability, condition and price.</p>
            </div>
            <Link href="/inventory" className="hidden items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold sm:inline-flex">
              View all cars <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Under UGX 30M", "Affordable city cars", "maxPrice=30000000"],
              ["UGX 30M–60M", "Everyday value", "minPrice=30000001&maxPrice=60000000"],
              ["UGX 60M–120M", "Family and 4x4", "minPrice=60000001&maxPrice=120000000"],
              ["UGX 120M+", "Premium vehicles", "minPrice=120000001"],
            ].map(([label, caption, filter]) => (
              <Link key={label} href={`/inventory?${filter}`} className="rounded-xl border border-[#e2d9e5] bg-[#fbf9fc] p-4 transition hover:border-[#c98bc9] hover:bg-white">
                <span className="block text-sm font-bold">{label}</span>
                <span className="mt-1 block text-xs text-[#716977]">{caption}</span>
              </Link>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {vehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
          </div>
        </div>
      </section>

      <CategorySection />
      <BrandSection />

      <section className="bg-[#eee8ef] py-20">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">A confident purchase</p>
            <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Good questions make a better deal.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#716977]">No listing can replace your own checks. Take your time, inspect the car and agree every detail before money changes hands.</p>
            <Link href="/guides" className="mt-6 inline-flex items-center gap-2 text-sm font-bold">Read the Uganda car-buying guides <ArrowRight size={16} /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [BadgeCheck, "Ask about the history", "Request service records, import details and any known repairs."],
              [CarFront, "Arrange an inspection", "Use a qualified independent mechanic and test the car safely."],
              [Wallet, "Agree payment safely", "Confirm the seller and account details independently before paying."],
              [CheckCircle2, "Keep a written record", "Get the agreed price, condition and handover terms in writing."],
            ].map(([Icon, title, copy]) => {
              const TipIcon = Icon as typeof BadgeCheck
              return <article key={title as string} className="rounded-xl bg-white p-5"><TipIcon size={21} className="text-[#824882]" /><h3 className="mt-4 font-bold">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#716977]">{copy as string}</p></article>
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#9e579e]">Useful before you buy</p><h2 className="font-serif text-4xl sm:text-5xl">The local buyer’s reading list.</h2></div>
            <Link href="/guides" className="hidden text-sm font-bold sm:block">All guides <ArrowRight className="ml-1 inline" size={16} /></Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {buyingGuides.map((guide) => <Link key={guide.href} href={guide.href} className="group rounded-xl border border-[#e2d9e5] p-6 transition hover:border-[#c98bc9] hover:shadow-md"><BookOpen size={22} className="text-[#824882]" /><h3 className="mt-7 font-serif text-2xl">{guide.title}</h3><p className="mt-2 text-sm leading-6 text-[#716977]">{guide.copy}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold">Read guide <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></Link>)}
          </div>
        </div>
      </section>

      <section className="bg-[#171219] py-20 text-white">
        <div className="mx-auto grid max-w-[1280px] gap-8 px-5 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#dbaedb]">Ready for your next car?</p>
            <h2 className="font-serif text-4xl sm:text-5xl">Sell, trade or ask about finance.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65">Start a conversation and choose a recipient in WhatsApp. Any valuation or finance discussion is an enquiry—not an offer or approval.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/sell-your-car" className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]">Value my car <ArrowRight size={16} /></Link>
            <Link href="/finance" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold text-white"><Banknote size={16} /> Finance options</Link>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

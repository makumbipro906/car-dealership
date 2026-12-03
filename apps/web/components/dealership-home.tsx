"use client"

import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CarFront,
  MessageCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"
import { VehicleCard } from "./vehicle-card"
import { CategorySection } from "./category-section"
import { QuickSearch } from "./quick-search"
import { FaqList } from "./faq-list"
import { dealership } from "@/lib/dealership"
import { faqs } from "@/lib/content"
import { whatsappHref } from "@/lib/contact"
import { ugandaBudgetBands } from "@/lib/uganda-budget-bands"
import type { Vehicle } from "./dealership-data"

const assuranceIcons = [ShieldCheck, BadgeCheck, CarFront, Banknote]
const buyerToolCards: Array<[string, string, string]> = [
  [
    "Import cost",
    "Estimate import charges with transparent assumptions.",
    "/import-tax-calculator",
  ],
  [
    "Finance",
    "Understand deposits, instalments and total repayment.",
    "/finance",
  ],
  [
    "Buying guides",
    "Check the car, paperwork and payment before you commit.",
    "/guides",
  ],
  ["Service", "Book servicing and find aftercare support.", "/service"],
]

export function DealershipHome({ vehicles }: { vehicles: Vehicle[] }) {
  const heroFaqs = faqs.slice(0, 5)
  const stockVehicles = vehicles.filter(
    (vehicle) => vehicle.badge !== "Sample listing"
  )
  const heroImage =
    stockVehicles.find((vehicle) => vehicle.image)?.image ||
    "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=2200&q=90"

  return (
    <main className="overflow-hidden bg-[#f6f3f7] text-[#171219]">
      <SiteHeader />

      <section className="relative min-h-[650px] pt-[112px] text-white">
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 size-full object-cover object-[58%_58%]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,10,14,.92)_0%,rgba(12,10,14,.68)_44%,rgba(12,10,14,.08)_100%),linear-gradient(0deg,rgba(12,10,14,.5)_0%,transparent_42%)]" />
        <div className="relative mx-auto max-w-[1280px] px-5 pt-14 pb-16 lg:px-8">
          <div className="flex min-h-[430px] flex-col justify-center gap-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[720px]">
              <p className="mb-6 flex items-center gap-3 text-xs font-bold tracking-[0.23em] text-[#f1d2ed] uppercase">
                <span className="h-px w-9 bg-[#c98bc9]" /> Orchid Motors · Kampala
              </p>
              <h1 className="font-serif text-[48px] leading-[0.98] tracking-[-0.035em] sm:text-[72px] lg:text-[88px]">
                Find your next car at{" "}
                <em className="font-normal text-[#dfaddf]">Orchid Motors.</em>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                Shop in UGX, compare the details that matter, and confirm a
                vehicle with Orchid Motors before you travel.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/inventory"
                  className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-7 py-4 text-sm font-bold text-[#171219] transition hover:-translate-y-0.5 hover:bg-[#ddaedb]"
                >
                  Browse cars <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link
                  href="/find-a-car"
                  className="rounded-full border border-white/40 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Help me choose
                </Link>
                <Link
                  href="/sell-your-car"
                  className="rounded-full border border-white/40 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Sell your car with us
                </Link>
                <a
                  href={whatsappHref(
                    `Hello ${dealership.name}, could you tell me which cars are currently available?`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/65">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} aria-hidden="true" /> Multi-point
                  inspection
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck size={14} aria-hidden="true" /> Warranty options
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet size={14} aria-hidden="true" /> Part exchange
                </span>
              </p>
            </div>

            <aside aria-label="Car comparison" className="hidden w-full max-w-[330px] rounded-2xl border border-white/20 bg-[#171219]/45 p-6 text-white shadow-2xl backdrop-blur-md lg:block">
              <p className="text-xs font-bold tracking-[0.18em] text-[#e2bce2] uppercase">
                Make a shortlist
              </p>
              <h2 className="mt-4 font-serif text-3xl leading-tight">
                Compare before you decide.
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/70">
                Put up to three cars side by side, then check the details that
                matter to you.
              </p>
              <Link href="/compare" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219] transition hover:bg-[#ddaedb]">
                Compare cars <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </aside>
          </div>

          <div className="mt-9 max-w-[980px]">
            <QuickSearch />
          </div>
        </div>
      </section>

      <section
        className="border-b border-[#e2d9e5] bg-white"
        aria-label={`Why buy from ${dealership.name}`}
      >
        <div className="mx-auto grid max-w-[1280px] gap-6 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          {dealership.assurances.map((item, index) => {
            const Icon = assuranceIcons[index] ?? ShieldCheck
            return (
              <article key={item.title} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold">{item.title}</h2>
                  <p className="mt-1 text-xs leading-5 text-[#716977]">
                    {item.description}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="bg-white py-14" aria-labelledby="budget-heading">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#824882] uppercase">
                Browse by budget
              </p>
              <h2
                id="budget-heading"
                className="mt-2 font-serif text-3xl sm:text-4xl"
              >
                Start with your price range.
              </h2>
            </div>
            <p className="max-w-md text-xs leading-5 text-[#716977]">
              These Uganda Shilling bands reflect advertised prices, not
              completed sales or a vehicle valuation.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ugandaBudgetBands.map(({ id, label, caption }) => (
              <Link
                key={id}
                href={`/inventory?price=${id}`}
                className="group rounded-xl border border-[#e2d9e5] bg-[#fbf9fc] p-5 transition hover:-translate-y-0.5 hover:border-[#c98bc9] hover:bg-[#f4eaf4] hover:shadow-sm"
              >
                <span className="block text-sm font-bold text-[#171219]">
                  {label}
                </span>
                <span className="mt-2 block text-xs leading-5 text-[#716977]">
                  {caption}
                </span>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#6f3a70]">
                  Browse cars <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CategorySection vehicles={vehicles} />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[#9e579e] uppercase">
                Our car selection
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl">
                Explore the Orchid Motors selection.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#716977]">
                {vehicles.some((vehicle) => vehicle.badge === "Sample listing")
                  ? "Some listings are illustrative examples, not live stock. Contact Orchid Motors to confirm current availability, price and details."
                  : "Contact Orchid Motors to confirm current availability, price and details before travelling."}
              </p>
            </div>
            <Link
              href="/inventory"
              className="hidden items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold sm:inline-flex"
            >
              View all cars <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {vehicles.slice(0, 8).map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/inventory"
              className="inline-flex items-center gap-2 rounded-full border border-[#d4cad7] px-5 py-3 text-sm font-bold"
            >
              View all cars <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section
        className="bg-[#171219] py-16 text-white sm:py-20"
        aria-labelledby="seller-journey-heading"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#dbaedb] uppercase">
                Selling or trading?
              </p>
              <h2
                id="seller-journey-heading"
                className="mt-3 font-serif text-4xl leading-tight sm:text-5xl"
              >
                Start with a private appraisal.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/70">
                Share the car’s details and photos. The Orchid Motors team will
                review them with you; your request is never published
                automatically.
              </p>
              <Link
                href="/sell-your-car"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219] transition hover:bg-[#ddaedb]"
              >
                Sell or trade your car <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ol className="grid gap-3 sm:grid-cols-3">
              {[
                ["01", "Share the details", "Mileage, history, condition and photos."],
                ["02", "We review it", "Our team follows up to clarify the vehicle."],
                ["03", "Agree next steps", "Discuss an outright sale or part exchange."],
              ].map(([number, title, copy]) => (
                <li
                  key={number}
                  className="rounded-xl border border-white/15 bg-white/[0.04] p-4"
                >
                  <span className="text-xs font-bold tracking-[0.14em] text-[#dbaedb]">
                    {number}
                  </span>
                  <h3 className="mt-3 font-serif text-xl">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-white/65">{copy}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-[#eee8ef] py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {buyerToolCards.map(([title, copy, href]) => (
              <Link
                key={href}
                href={href}
                className="group rounded-xl border border-[#e2d9e5] bg-white p-5 transition hover:border-[#c98bc9] hover:shadow-sm"
              >
                <span className="text-xs font-bold tracking-[0.14em] text-[#824882] uppercase">
                  Buyer tools
                </span>
                <span className="mt-2 flex items-center justify-between gap-3 font-serif text-2xl">
                  {title}
                  <ArrowRight size={18} className="text-[#824882] transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm leading-6 text-[#716977]">
                  {copy}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f6f3f7] py-20">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#9e579e] uppercase">
              Questions, answered
            </p>
            <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
              The things buyers ask us most.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#716977]">
              If your question is not here, call the showroom or send a WhatsApp
              message. We would rather answer it before you travel.
            </p>
            <Link
              href="/faq"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold"
            >
              All common questions <ArrowRight size={16} />
            </Link>
          </div>
          <FaqList items={heroFaqs} />
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}

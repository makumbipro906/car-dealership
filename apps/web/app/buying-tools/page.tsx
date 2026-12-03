import type { Metadata } from "next"
import {
  ArrowRight,
  Banknote,
  BookOpenCheck,
  Calculator,
  CalendarCheck,
  CarFront,
  MapPin,
  Search,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { OwnershipCostPlanner } from "@/components/ownership-cost-planner"
import { QuickSearch } from "@/components/quick-search"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Car-buying tools for Uganda",
  description:
    "Find, compare, cost and research a car in one place. Use Uganda inventory, import-tax estimates, finance tools, vehicle research and buying guides.",
  alternates: { canonical: "/buying-tools" },
}

const stages = [
  {
    number: "01",
    title: "Find your shortlist",
    description:
      "Search live listings, narrow the details that matter and compare your favourites.",
    icon: Search,
    links: [
      {
        label: "Guided car finder",
        href: "/find-a-car",
        copy: "Start with how you plan to use the vehicle and your UGX budget.",
      },
      {
        label: "Request a specific vehicle",
        href: "/vehicle-sourcing",
        copy: "Ask about a car, 4x4, pickup or commercial vehicle not currently listed.",
      },
      {
        label: "Browse all cars",
        href: "/inventory",
        copy: "Filter by make, budget, body type, location and specification.",
      },
      {
        label: "Compare cars",
        href: "/compare",
        copy: "Review up to three vehicles in a single side-by-side table.",
      },
      {
        label: "Find cars near you",
        href: "/showrooms",
        copy: "Choose a district or run a private, one-shot location check.",
      },
    ],
  },
  {
    number: "02",
    title: "Understand the full cost",
    description:
      "Look beyond the asking price with transparent tools that explain their assumptions.",
    icon: Calculator,
    links: [
      {
        label: "Import tax calculator",
        href: "/import-tax-calculator",
        copy: "Estimate Uganda duty, VAT, levies and landed cost from CIF.",
      },
      {
        label: "Finance options",
        href: "/finance",
        copy: "Explore deposit, term and total repayment using your own figures.",
      },
      {
        label: "Sell or trade",
        href: "/sell-your-car",
        copy: "Start a sale or part-exchange conversation with the dealership.",
      },
    ],
  },
  {
    number: "03",
    title: "Research and verify",
    description:
      "Compare independent information, ask better questions and inspect the actual vehicle.",
    icon: BookOpenCheck,
    links: [
      {
        label: "Vehicle research",
        href: "/vehicle-research",
        copy: "Use independent market listings as context alongside official valuation guidance; these are not Orchid Motors stock.",
      },
      {
        label: "Buying guides",
        href: "/guides",
        copy: "Follow inspection, ownership, payment, tax and finance checklists.",
      },
      {
        label: "Customer reviews",
        href: "/reviews",
        copy: "Read dealership feedback before arranging a visit.",
      },
    ],
  },
  {
    number: "04",
    title: "Arrange the next step",
    description:
      "Move from research to a viewing, test drive or ownership conversation when you are ready.",
    icon: CalendarCheck,
    links: [
      {
        label: "Book a viewing",
        href: "/inventory",
        copy: "Open a listing and request a viewing or test drive.",
      },
      {
        label: "Servicing & repairs",
        href: "/service",
        copy: "Ask the workshop about maintenance, diagnostics and repairs.",
      },
      {
        label: "Account & requests",
        href: "/profile",
        copy: "Keep saved cars, searches and requests together.",
      },
    ],
  },
] as const

export default async function BuyingToolsPage({
  searchParams,
}: {
  searchParams: Promise<{
    price?: string | string[]
    vehicle?: string | string[]
  }>
}) {
  const { price: priceParam, vehicle: vehicleParam } = await searchParams
  const rawPrice = Array.isArray(priceParam) ? priceParam[0] : priceParam
  const parsedPrice = rawPrice ? Number(rawPrice) : Number.NaN
  const initialPrice =
    Number.isSafeInteger(parsedPrice) && parsedPrice > 0
      ? parsedPrice
      : undefined
  const rawVehicle = Array.isArray(vehicleParam)
    ? vehicleParam[0]
    : vehicleParam
  const vehicleTitle = rawVehicle?.trim().slice(0, 120) || undefined

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Buyer toolkit"
        title="One place for every step of buying a car."
        description="Start with a search, build a shortlist, understand the cost and verify the vehicle. Each tool has a clear purpose and stays connected to the next step."
        breadcrumb={{ label: "Buying tools", href: "/buying-tools" }}
      >
        <QuickSearch />
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-14 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          {stages.map((stage) => {
            const StageIcon = stage.icon
            return (
              <article
                key={stage.number}
                className="rounded-2xl border border-[#e2d9e5] bg-white p-6 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-12 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]">
                    <StageIcon size={22} aria-hidden="true" />
                  </span>
                  <span className="font-serif text-3xl text-[#d8c9da]">
                    {stage.number}
                  </span>
                </div>
                <h2 className="mt-6 font-serif text-3xl">{stage.title}</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#716977]">
                  {stage.description}
                </p>
                <div className="mt-6 divide-y divide-[#eee8f0] border-y border-[#eee8f0]">
                  {stage.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="group flex items-start justify-between gap-4 py-4"
                    >
                      <span>
                        <span className="block text-sm font-bold text-[#171219]">
                          {link.label}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-[#716977]">
                          {link.copy}
                        </span>
                      </span>
                      <ArrowRight
                        size={16}
                        className="mt-1 shrink-0 text-[#824882] transition group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 pb-14 lg:px-8">
        <OwnershipCostPlanner
          initialPrice={initialPrice}
          vehicleTitle={vehicleTitle}
        />
      </section>

      <section className="bg-[#171219] py-14 text-white">
        <div className="mx-auto grid max-w-[1280px] gap-7 px-5 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#dbaedb] uppercase">
              Keep your progress together
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
              Your shortlist belongs in your account.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
              Saved cars and saved searches stay separate from account sign-in,
              while viewing and trade-in requests remain available from your
              profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-5 py-3 text-sm font-bold text-[#171219]"
            >
              <UserRound size={16} aria-hidden="true" /> Open profile
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-bold"
            >
              <CarFront size={16} aria-hidden="true" /> Contact the team
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-12 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            [
              Banknote,
              "No online payment",
              "The site does not collect deposits or process transactions.",
            ],
            [
              MapPin,
              "Private location choice",
              "Nearby inventory uses one browser position without storing it.",
            ],
            [
              Calculator,
              "Estimates, not assessments",
              "Tax and finance results are planning tools, not official offers.",
            ],
          ].map(([Icon, title, copy]) => {
            const NoteIcon = Icon as typeof Banknote
            return (
              <div
                key={title as string}
                className="rounded-xl border border-[#e2d9e5] bg-white p-5"
              >
                <NoteIcon
                  size={19}
                  className="text-[#824882]"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-sm font-bold">{title as string}</h3>
                <p className="mt-2 text-xs leading-5 text-[#716977]">
                  {copy as string}
                </p>
              </div>
            )
          })}
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

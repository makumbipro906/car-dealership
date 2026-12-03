import type { Metadata } from "next"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  MessageCircle,
  Phone,
  Settings,
  ShieldCheck,
} from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { formatUGX, type Vehicle } from "@/components/dealership-data"
import { SiteHeader } from "@/components/site-header"
import { VehicleCard } from "@/components/vehicle-card"
import { VehicleGallery } from "@/components/vehicle-gallery"
import { VehicleFinanceCalculator } from "@/components/vehicle-finance"
import { VehicleImportTaxCalculator } from "@/components/vehicle-import-tax"
import { VehicleResearchLinks } from "@/components/vehicle-research-links"
import { DealerCard } from "@/components/dealer-card"
import { whatsappHref } from "@/lib/contact"
import { dealership, siteUrl } from "@/lib/dealership"
import { estimateMonthly, financeAssumptions } from "@/lib/finance"
import {
  getPublishedVehicle,
  getSimilarPublishedVehicles,
} from "@/lib/vehicle-repository"
import { ViewingRequestForm } from "@/components/viewing-request-form"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const numericId = Number(id)
  const vehicle = Number.isSafeInteger(numericId)
    ? await getPublishedVehicle(numericId)
    : undefined
  if (!vehicle) return { title: "Vehicle not found" }

  const title = `${vehicle.year} ${vehicle.title} for sale`
  const description = `${vehicle.year} ${vehicle.title} — ${formatUGX(vehicle.price)}, ${vehicle.mileage}, ${vehicle.fuel}, ${vehicle.transmission}${vehicle.location ? `, ${vehicle.location}` : ""}. Enquire with ${dealership.name} in Kampala.`

  return {
    title,
    description,
    alternates: { canonical: `/vehicle/${vehicle.id}` },
    openGraph: {
      title: `${title} | ${dealership.name}`,
      description,
      url: `${siteUrl}/vehicle/${vehicle.id}`,
      images: vehicle.image
        ? [{ url: vehicle.image, width: 1200, height: 800, alt: vehicle.title }]
        : undefined,
      type: "website",
    },
  }
}

function labelFromSlug(slug: string) {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function specValue(value: string | number | boolean) {
  if (typeof value === "boolean") return value ? "Yes" : "No"
  return String(value)
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  const vehicle = Number.isSafeInteger(numericId)
    ? await getPublishedVehicle(numericId)
    : undefined
  if (!vehicle) notFound()

  const estimated = estimateMonthly(vehicle.price)
  const similar = await getSimilarPublishedVehicles({
    vehicleId: vehicle.id,
    brand: vehicle.brand,
    category: vehicle.primaryCategory,
  })

  const enquiry = whatsappHref(
    `Hello ${dealership.name}, I'm interested in the ${vehicle.year} ${vehicle.title} listed at ${formatUGX(vehicle.price)}. Please confirm current availability, condition and viewing options. I'd also like to ask about an inspection or test drive.`
  )
  const callHref = `${dealership.phoneHref}`

  const coreSpecs: Array<[string, string]> = [
    ["Year", String(vehicle.year)],
    ["Mileage", vehicle.mileage],
    ["Fuel", vehicle.fuel],
    ["Transmission", vehicle.transmission],
    [
      "Engine",
      vehicle.engineCapacityCc
        ? `${vehicle.engineCapacityCc.toLocaleString()} cc`
        : "Not provided",
    ],
    ["Drivetrain", vehicle.drivetrain ?? "Not provided"],
    ["Body type", vehicle.category],
    [
      "Seats",
      vehicle.seatingCapacity
        ? String(vehicle.seatingCapacity)
        : "Not provided",
    ],
    ["Exterior colour", vehicle.exteriorColor ?? "Not provided"],
    ["Condition", vehicle.condition ?? "Confirm with Orchid Motors"],
    [
      "Location",
      vehicle.location ? `${vehicle.location}, Uganda` : "Confirm with Orchid Motors",
    ],
  ]
  const extraSpecs = Object.entries(vehicle.specifications ?? {}).map(
    ([key, value]) => [labelFromSlug(key), specValue(value)] as [string, string]
  )

  const images = vehicle.gallery?.length
    ? vehicle.gallery
    : [vehicle.image].filter(Boolean)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${vehicle.year} ${vehicle.title}`,
    brand: { "@type": "Brand", name: vehicle.brand },
    model: vehicle.title,
    vehicleModelDate: String(vehicle.year),
    bodyType: vehicle.category,
    color: vehicle.exteriorColor,
    fuelType: vehicle.fuel,
    vehicleTransmission: vehicle.transmission,
    seatingCapacity: vehicle.seatingCapacity,
    numberOfDoors: vehicle.specifications?.doors ?? undefined,
    mileageFromOdometer: vehicle.mileageKm
      ? {
          "@type": "QuantitativeValue",
          value: vehicle.mileageKm,
          unitCode: "KMT",
        }
      : undefined,
    vehicleEngine: vehicle.engineCapacityCc
      ? {
          "@type": "EngineSpecification",
          engineDisplacement: {
            "@type": "QuantitativeValue",
            value: vehicle.engineCapacityCc,
            unitCode: "CMQ",
          },
        }
      : undefined,
    image: images,
    description: vehicle.description,
    itemCondition:
      vehicle.condition === "New"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: vehicle.price,
      priceCurrency: "UGX",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/vehicle/${vehicle.id}`,
      seller: { "@id": `${siteUrl}/#dealership` },
    },
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Cars for sale",
        item: `${siteUrl}/inventory`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${vehicle.year} ${vehicle.title}`,
        item: `${siteUrl}/vehicle/${vehicle.id}`,
      },
    ],
  }

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] pb-24 text-[#171219] lg:pb-0">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-[1280px] px-5 py-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-[#716977]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#171219]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/inventory"
                className="inline-flex items-center gap-1 hover:text-[#171219]"
              >
                <ArrowLeft size={14} /> Cars for sale
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-[#171219]">
              {vehicle.title}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.35fr_.65fr]">
          <div className="min-w-0">
            <VehicleGallery
              title={`${vehicle.year} ${vehicle.title}`}
              images={images}
            />

            <div className="mt-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#f4eaf4] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-[#824882] uppercase">
                  {vehicle.category}
                </span>
                {vehicle.condition && (
                  <span className="rounded-full border border-[#d4cad7] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-[#625b67] uppercase">
                    {vehicle.condition}
                  </span>
                )}
                {vehicle.badge && (
                  <span className="rounded-full bg-[#171219] px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-white uppercase">
                    {vehicle.badge}
                  </span>
                )}
              </div>
              <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">
                {vehicle.year} {vehicle.title}
              </h1>
              {vehicle.location && (
                <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#716977]">
                  <MapPin size={15} aria-hidden="true" />
                  {vehicle.location}, Uganda
                </p>
              )}
              {vehicle.description && (
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#625b67]">
                  {vehicle.description}
                </p>
              )}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                [Gauge, "Mileage", vehicle.mileage],
                [Fuel, "Fuel", vehicle.fuel],
                [Settings, "Transmission", vehicle.transmission],
                [CalendarCheck, "Year", String(vehicle.year)],
                [CarFront, "Body type", vehicle.category],
                [
                  BadgeCheck,
                  "Condition",
                  vehicle.condition || "Confirm with Orchid Motors",
                ],
              ].map(([Icon, label, value]) => {
                const SpecIcon = Icon as typeof Gauge
                return (
                  <div
                    key={label as string}
                    className="flex items-center gap-3 rounded-xl border border-[#e2d9e5] bg-white p-4"
                  >
                    <SpecIcon
                      size={18}
                      className="text-[#824882]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs text-[#716977]">
                        {label as string}
                      </p>
                      <p className="mt-0.5 text-sm font-bold">
                        {value as string}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <section
              className="mt-8 rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-7"
              aria-labelledby="specs-heading"
            >
              <h2 id="specs-heading" className="font-serif text-3xl">
                Full specification
              </h2>
              <p className="mt-2 text-sm text-[#716977]">
                Details supplied for this listing. Confirm anything critical to
                you before you commit.
              </p>
              <dl className="mt-5 grid gap-x-8 gap-y-0 sm:grid-cols-2">
                {[...coreSpecs, ...extraSpecs].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-[#eee8f0] py-3 text-sm"
                  >
                    <dt className="text-[#716977]">{label}</dt>
                    <dd className="text-right font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <div className="mt-8">
              <VehicleResearchLinks
                brand={vehicle.brand}
                title={vehicle.title}
              />
            </div>

            <div className="mt-8">
              <VehicleImportTaxCalculator
                vehicle={{
                  title: `${vehicle.year} ${vehicle.title}`,
                  year: vehicle.year,
                  category: vehicle.category,
                  fuel: vehicle.fuel,
                  engineCapacityCc: vehicle.engineCapacityCc,
                  seatingCapacity: vehicle.seatingCapacity,
                }}
              />
            </div>

            <div className="mt-8">
              <VehicleFinanceCalculator
                price={vehicle.price}
                title={`${vehicle.year} ${vehicle.title}`}
              />
            </div>

            {similar.length > 0 && (
              <section className="mt-12" aria-labelledby="similar-heading">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <h2
                    id="similar-heading"
                    className="font-serif text-3xl sm:text-4xl"
                  >
                    Similar cars to compare
                  </h2>
                  <Link
                    href="/inventory"
                    className="text-sm font-bold underline decoration-[#c98bc9] underline-offset-4"
                  >
                    View all cars
                  </Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {similar.map((item) => (
                    <VehicleCard key={item.id} vehicle={item} />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-[#e2d9e5] bg-white p-6 shadow-[0_12px_34px_rgba(23,18,25,.06)]">
              <p className="text-xs font-bold tracking-[0.16em] text-[#824882] uppercase">
                Asking price
              </p>
              <p className="mt-2 text-3xl font-bold">
                {formatUGX(vehicle.price)}
              </p>
              <p className="mt-2 rounded-lg bg-[#f6f3f7] px-3 py-2 text-sm">
                <span className="font-bold">
                  {formatUGX(Math.round(estimated.monthly))}/month
                </span>
                <span className="text-[#716977]">
                  {" "}
                  from {financeAssumptions.depositPercent}% deposit ·{" "}
                  {financeAssumptions.months} months
                </span>
              </p>
              <p className="mt-2 text-xs leading-5 text-[#716977]">
                {vehicle.badge ? "Sample listing price. " : ""}Confirm the
                current price, fees and availability with the sales desk.
              </p>
              <Link
                href={`/buying-tools?price=${vehicle.price}&vehicle=${encodeURIComponent(`${vehicle.year} ${vehicle.title}`)}#cost-planner`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4"
              >
                Build an all-in cost plan{" "}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              <div className="mt-5 grid gap-2">
                <a
                  href={enquiry}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
                >
                  <MessageCircle size={17} aria-hidden="true" /> Ask about this
                  car
                </a>
                <a
                  href={callHref}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#d4cad7] px-5 text-sm font-bold transition hover:bg-[#f6f3f7]"
                >
                  <Phone size={16} aria-hidden="true" /> Call {dealership.phone}
                </a>
                <a
                  href="#request-viewing"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#d4cad7] px-5 text-sm font-bold transition hover:bg-[#f6f3f7]"
                >
                  <CalendarCheck size={16} aria-hidden="true" /> Request a
                  viewing
                </a>
              </div>

              <div className="mt-5 rounded-xl bg-[#f6f3f7] p-4">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <ShieldCheck
                    size={17}
                    className="text-[#824882]"
                    aria-hidden="true"
                  />{" "}
                  Before you decide
                </h2>
                <ul className="mt-3 space-y-2 text-xs leading-5 text-[#625b67]">
                  <li className="flex gap-2">
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-[#824882]"
                      aria-hidden="true"
                    />{" "}
                    Ask to see the inspection findings and service history.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-[#824882]"
                      aria-hidden="true"
                    />{" "}
                    Arrange an independent mechanic and a test drive.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-[#824882]"
                      aria-hidden="true"
                    />{" "}
                    Verify the payee, price and written terms before paying.
                  </li>
                </ul>
              </div>

              <p className="mt-4 text-center text-xs leading-5 text-[#716977]">
                Part-exchanging?{" "}
                <Link
                  href="/sell-your-car"
                  className="font-bold underline underline-offset-2"
                >
                  Get your current car appraised
                </Link>
                .
              </p>
            </div>

            <div
              id="request-viewing"
              className="scroll-mt-24 rounded-2xl border border-[#e2d9e5] bg-white p-6"
            >
              <ViewingRequestForm vehicleId={vehicle.id} />
            </div>

            <DealerCard vehicleTitle={`${vehicle.year} ${vehicle.title}`} />

            <div className="rounded-2xl border border-[#e2d9e5] bg-[#eee8ef] p-5 text-sm leading-6 text-[#625b67]">
              <p className="font-bold text-[#171219]">Ask about handover</p>
              <p className="mt-2">
                {dealership.handover.join(", ")}. Ask which of these are
                included in the price for this car.
              </p>
              <Link
                href="/warranty"
                className="mt-3 inline-flex text-sm font-bold text-[#171219] underline decoration-[#c98bc9] underline-offset-4"
              >
                Warranty &amp; aftercare
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2d9e5] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">
              {formatUGX(vehicle.price)}
            </p>
            <p className="truncate text-[11px] text-[#716977]">
              {formatUGX(Math.round(estimated.monthly))}/mo estimate
            </p>
          </div>
          <a
            href={callHref}
            aria-label={`Call ${dealership.name}`}
            className="grid size-11 place-items-center rounded-full border border-[#d4cad7]"
          >
            <Phone size={18} aria-hidden="true" />
          </a>
          <a
            href={enquiry}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#171219] px-4 text-sm font-bold text-white"
          >
            <MessageCircle size={16} aria-hidden="true" /> WhatsApp
          </a>
        </div>
      </div>

      <SiteFooter />
    </main>
  )
}

import type { Metadata } from "next"
import { ArrowRight, BadgeCheck, ClipboardCheck, Truck } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { VehicleSourcingForm } from "@/components/vehicle-sourcing-form"
import { dealership } from "@/lib/dealership"

export const metadata: Metadata = {
  title: "Request a vehicle or fleet in Uganda",
  description:
    "Tell Orchid Motors what car, 4x4, pickup or commercial vehicle you need. Request a sourcing, inspection or delivery conversation in Uganda.",
  alternates: { canonical: "/vehicle-sourcing" },
}

const steps = [
  [
    ClipboardCheck,
    "Describe the requirement",
    "Share the type, quantity, budget, steering preference and delivery district that matter to you.",
  ],
  [
    BadgeCheck,
    "Confirm the details",
    "The team can check availability and clarify the exact specification, condition and any import or registration details.",
  ],
  [
    Truck,
    "Agree next steps directly",
    "Discuss inspection, timing, transport and any parts or after-sales needs before making a decision.",
  ],
] as const

export default function VehicleSourcingPage() {
  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow={`${dealership.name} · Uganda`}
        title="Looking for a vehicle that isn’t listed?"
        description="Send a request for a specific model, 4x4, pickup, bus, truck or fleet. We’ll check what can be arranged and confirm the details with you—no online payment or automatic reservation."
        breadcrumb={{ label: "Buying tools", href: "/buying-tools" }}
      />

      <section className="mx-auto grid max-w-[1280px] gap-8 px-5 py-12 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <aside>
          <h2 className="font-serif text-3xl">A clear sourcing conversation</h2>
          <div className="mt-6 space-y-5">
            {steps.map(([Icon, title, copy], index) => (
              <article key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eee5ef] text-[#824882]">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-[0.12em] text-[#824882] uppercase">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#716977]">
                    {copy}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 rounded-xl border border-[#e2d9e5] bg-white p-5 text-sm leading-6 text-[#625b67]">
            <p className="font-bold text-[#171219]">
              Check the full cost before you commit
            </p>
            <p className="mt-2">
              For an imported vehicle, request a written breakdown of the
              vehicle price, freight, taxes, registration and delivery. The
              Uganda tax calculator is an estimate, not an official assessment.
            </p>
            <Link
              href="/import-tax-calculator"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4"
            >
              Estimate import costs <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <Link
            href="/inventory"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#6f3a70]"
          >
            Browse current stock <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </aside>
        <div>
          <h2 className="mb-2 font-serif text-3xl">Tell us what you need</h2>
          <p className="mb-5 text-sm leading-6 text-[#716977]">
            Share only the details you’re comfortable sending. Review the
            WhatsApp draft before you send it to {dealership.name}.
          </p>
          <VehicleSourcingForm />
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

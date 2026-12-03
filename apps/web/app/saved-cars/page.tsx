import type { Metadata } from "next"
import { ArrowRight, Heart, UserRound } from "lucide-react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { SavedCars } from "@/components/saved-cars"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { getAuthenticatedUser } from "@/lib/authz"
import { getPublishedVehicles } from "@/lib/vehicle-repository"

export const metadata: Metadata = {
  title: "Saved cars",
  description:
    "Keep your vehicle shortlist together, compare listings and return to the cars you want to view.",
  alternates: { canonical: "/saved-cars" },
  robots: { index: false, follow: true },
}

export default async function SavedCarsPage() {
  const user = await getAuthenticatedUser()
  const vehicles = await getPublishedVehicles()

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <PageHeader
        eyebrow="Your shortlist"
        title="Saved cars, ready when you are."
        description="Keep the vehicles you like in one place, remove the ones that no longer fit and return to a listing whenever you are ready."
        breadcrumb={{ label: "Saved cars", href: "/saved-cars" }}
      >
        <Link
          href="/inventory"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#c98bc9] px-5 text-sm font-bold text-[#171219]"
        >
          <Heart size={16} aria-hidden="true" /> Browse cars
        </Link>
      </PageHeader>

      <section className="mx-auto max-w-[1280px] px-5 py-12 lg:px-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4eaf4] text-[#824882]">
              <UserRound size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">
                {user
                  ? "Your saved cars are synced to this account."
                  : "Saved on this device, without an account."}
              </p>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[#716977]">
                {user
                  ? "Use your profile for saved searches, sell or trade requests and viewing requests."
                  : "Cars saved while signed out stay in this browser. Sign in to manage account-synced saved cars."}
              </p>
            </div>
          </div>
          <Link
            href={user ? "/profile" : "/profile?next=%2Fsaved-cars"}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
          >
            {user ? "Open profile" : "Sign in"}{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10">
          <SavedCars vehicles={vehicles} />
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <h2 className="font-serif text-2xl">Ready to narrow the choice?</h2>
            <p className="mt-2 text-sm text-[#716977]">
              Add up to three cars to the comparison tray, or build a full cost
              plan before arranging a viewing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/compare"
              className="inline-flex min-h-11 items-center rounded-full bg-[#171219] px-5 text-sm font-bold text-white"
            >
              Compare cars
            </Link>
            <Link
              href="/buying-tools#cost-planner"
              className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
            >
              All-in cost planner
            </Link>
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

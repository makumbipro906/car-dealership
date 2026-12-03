import Link from "next/link"
import { ArrowLeft, CheckCircle2 } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { formatUGX } from "@/components/dealership-data"
import { getPublishedVehiclesByIds } from "@/lib/vehicle-repository"
import { estimateMonthly, financeAssumptions } from "@/lib/finance"
import { CompareSelectionSync } from "@/components/compare-selection-sync"
import { VehiclePhoto } from "@/components/vehicle-photo"

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string | string[] }>
}) {
  const { ids: rawIds } = await searchParams
  const parsedIds = (Array.isArray(rawIds) ? rawIds.join(",") : (rawIds ?? ""))
    .split(",")
    .map(Number)
    .filter((id) => Number.isSafeInteger(id) && id > 0)
    .slice(0, 3)
  const uniqueIds = [...new Set(parsedIds)]
  const vehicles = await getPublishedVehiclesByIds(uniqueIds)
  const comparisons = [
    ["Price", (vehicle: (typeof vehicles)[number]) => formatUGX(vehicle.price)],
    [
      "Illustrative monthly payment",
      (vehicle: (typeof vehicles)[number]) =>
        formatUGX(Math.round(estimateMonthly(vehicle.price).monthly)),
    ],
    [
      "Illustrative total incl. deposit",
      (vehicle: (typeof vehicles)[number]) =>
        formatUGX(
          Math.round(
            estimateMonthly(vehicle.price).total +
              estimateMonthly(vehicle.price).deposit
          )
        ),
    ],
    ["Year", (vehicle: (typeof vehicles)[number]) => String(vehicle.year)],
    [
      "Condition",
      (vehicle: (typeof vehicles)[number]) =>
        vehicle.condition ?? "Not provided",
    ],
    ["Body type", (vehicle: (typeof vehicles)[number]) => vehicle.category],
    ["Mileage", (vehicle: (typeof vehicles)[number]) => vehicle.mileage],
    ["Fuel", (vehicle: (typeof vehicles)[number]) => vehicle.fuel],
    [
      "Transmission",
      (vehicle: (typeof vehicles)[number]) => vehicle.transmission,
    ],
    [
      "Engine",
      (vehicle: (typeof vehicles)[number]) =>
        vehicle.engineCapacityCc
          ? `${vehicle.engineCapacityCc.toLocaleString()} cc`
          : "Not provided",
    ],
    [
      "Seats",
      (vehicle: (typeof vehicles)[number]) =>
        vehicle.seatingCapacity
          ? String(vehicle.seatingCapacity)
          : "Not provided",
    ],
    [
      "Viewing area",
      (vehicle: (typeof vehicles)[number]) =>
        vehicle.location
          ? `${vehicle.location}, Uganda`
          : "Confirm with Orchid Motors",
    ],
  ] as const

  return (
    <main className="min-h-screen bg-[#f6f3f7] pt-[76px] text-[#171219]">
      <SiteHeader />
      <CompareSelectionSync hasUrlSelection={uniqueIds.length > 0} />
      <section className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8">
        <Link
          href="/inventory"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#5e5662]"
        >
          <ArrowLeft size={16} /> Back to inventory
        </Link>
        <p className="mt-8 text-xs font-bold tracking-[0.18em] text-[#824882] uppercase">
          Buyer comparison
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">
          Compare vehicles side by side.
        </h1>
        <p className="mt-3 text-sm text-[#716977]">
          Compare listing details, then confirm specification and availability
          directly with Orchid Motors.
        </p>
        {vehicles.length ? (
          <div className="mt-8 overflow-x-auto rounded-xl border border-[#e2d9e5] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr>
                  <th className="w-40 p-4 text-xs tracking-wide text-[#716977] uppercase">
                    Details
                  </th>
                  {vehicles.map((vehicle) => (
                    <th
                      key={vehicle.id}
                      className="min-w-[220px] border-l border-[#e8e1ea] p-4 align-top"
                    >
                      <VehiclePhoto
                        src={vehicle.image}
                        alt={`${vehicle.title} photo`}
                        className="mb-3 aspect-[16/9] w-full rounded-md"
                      />
                      <Link
                        href={`/vehicle/${vehicle.id}`}
                        className="font-serif text-xl underline decoration-[#c98bc9] underline-offset-4"
                      >
                        {vehicle.title}
                      </Link>
                      <span className="mt-2 block text-sm font-bold">
                        {formatUGX(vehicle.price)}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisons.map(([label, value]) => (
                  <tr key={label} className="border-t border-[#e8e1ea]">
                    <th
                      scope="row"
                      className="p-4 text-xs font-bold text-[#716977]"
                    >
                      {label}
                    </th>
                    {vehicles.map((vehicle) => (
                      <td
                        key={vehicle.id}
                        className="border-l border-[#e8e1ea] p-4 text-sm"
                      >
                        {value(vehicle)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#e8e1ea]">
                  <td className="p-4"></td>
                  {vehicles.map((vehicle) => (
                    <td
                      key={vehicle.id}
                      className="border-l border-[#e8e1ea] p-4"
                    >
                      <div className="grid gap-2">
                        <Link
                          href={`/vehicle/${vehicle.id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#171219] px-4 py-2 text-xs font-bold text-white"
                        >
                          <CheckCircle2 size={14} /> View listing
                        </Link>
                        <Link
                          href={`/buying-tools?price=${vehicle.price}&vehicle=${encodeURIComponent(`${vehicle.year} ${vehicle.title}`)}#cost-planner`}
                          className="inline-flex items-center justify-center rounded-full border border-[#d4cad7] px-4 py-2 text-xs font-bold"
                        >
                          Build cost plan
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-[#e2d9e5] bg-white p-8 text-center">
            <h2 className="font-serif text-2xl">Choose vehicles to compare.</h2>
            <p className="mt-2 text-sm text-[#716977]">
              Select up to three vehicles from the inventory, then choose
              Compare.
            </p>
            <Link
              href="/inventory"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#171219] px-5 text-sm font-bold text-white"
            >
              Browse inventory
            </Link>
          </div>
        )}
        {vehicles.length > 0 && (
          <p className="mt-4 text-xs leading-5 text-[#716977]">
            Monthly and total-payment rows are illustrations using a{" "}
            {financeAssumptions.depositPercent}% deposit,{" "}
            {financeAssumptions.annualRate}% annual rate and{" "}
            {financeAssumptions.months}-month term. They exclude fees, insurance
            and import charges and are not lender offers or approvals. Use a
            cost plan for a fuller scenario.
          </p>
        )}
      </section>
      <SiteFooter />
    </main>
  )
}

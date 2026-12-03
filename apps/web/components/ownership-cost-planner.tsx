"use client"

import { ArrowRight, Calculator, Info } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { calculateOwnershipCost } from "@/lib/ownership-cost"
import { formatUGX } from "./dealership-data"

const fieldClass =
  "mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]"
const labelClass = "text-xs font-bold text-[#625b67]"

function numericValue(value: string) {
  return value.trim() ? Number(value) : 0
}

export function OwnershipCostPlanner({
  initialPrice,
  vehicleTitle,
}: {
  initialPrice?: number
  vehicleTitle?: string
}) {
  const [vehiclePrice, setVehiclePrice] = useState(
    initialPrice ? String(initialPrice) : ""
  )
  const [importCharges, setImportCharges] = useState("")
  const [registration, setRegistration] = useState("")
  const [insurance, setInsurance] = useState("")
  const [repairs, setRepairs] = useState("")
  const [deposit, setDeposit] = useState("")
  const [annualRate, setAnnualRate] = useState("18")
  const [financeFees, setFinanceFees] = useState("")
  const [termMonths, setTermMonths] = useState("48")

  const result = calculateOwnershipCost({
    vehiclePrice: numericValue(vehiclePrice),
    importCharges: numericValue(importCharges),
    registrationAndLocalFees: numericValue(registration),
    insuranceAndProtection: numericValue(insurance),
    immediateRepairsAndExtras: numericValue(repairs),
    deposit: numericValue(deposit),
    annualRatePercent: numericValue(annualRate),
    financeFees: numericValue(financeFees),
    termMonths: numericValue(termMonths),
  })

  return (
    <section
      id="cost-planner"
      className="scroll-mt-28 rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-sm sm:p-8"
      aria-labelledby="cost-planner-heading"
    >
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#824882] uppercase">
        <Calculator size={15} aria-hidden="true" /> All-in cost planner
      </p>
      <h2
        id="cost-planner-heading"
        className="mt-2 font-serif text-3xl sm:text-4xl"
      >
        Build one complete cost scenario.
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-[#716977]">
        Bring the vehicle price, confirmed import charges, local costs and your
        finance assumptions together. Use zero for costs that do not apply.
        Nothing is saved or sent to a lender.
      </p>
      {vehicleTitle && (
        <p className="mt-4 rounded-lg bg-[#f6f3f7] px-4 py-3 text-sm font-semibold">
          Planning for: {vehicleTitle}
        </p>
      )}

      <div className="mt-7 grid gap-7 lg:grid-cols-2">
        <fieldset>
          <legend className="text-sm font-bold">
            1. Purchase and ownership costs
          </legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Vehicle price (UGX)
              <input
                value={vehiclePrice}
                onChange={(event) => setVehiclePrice(event.currentTarget.value)}
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="e.g. 50000000"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Import charges (UGX)
              <input
                value={importCharges}
                onChange={(event) =>
                  setImportCharges(event.currentTarget.value)
                }
                type="number"
                min="0"
                step="100000"
                inputMode="numeric"
                placeholder="0 for a local car"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Registration &amp; local fees (UGX)
              <input
                value={registration}
                onChange={(event) => setRegistration(event.currentTarget.value)}
                type="number"
                min="0"
                step="10000"
                inputMode="numeric"
                placeholder="0"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Insurance / protection (UGX)
              <input
                value={insurance}
                onChange={(event) => setInsurance(event.currentTarget.value)}
                type="number"
                min="0"
                step="10000"
                inputMode="numeric"
                placeholder="0"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Immediate repairs &amp; extras (UGX)
              <input
                value={repairs}
                onChange={(event) => setRepairs(event.currentTarget.value)}
                type="number"
                min="0"
                step="10000"
                inputMode="numeric"
                placeholder="0"
                className={fieldClass}
              />
            </label>
            <p className="rounded-lg border border-[#e2d9e5] bg-[#fbf9fc] p-3 text-xs leading-5 text-[#716977]">
              Importing? Use the itemised total from the{" "}
              <Link
                href="/import-tax-calculator"
                className="font-bold underline underline-offset-2"
              >
                Uganda import calculator
              </Link>
              . Do not use a retail asking price as customs value.
            </p>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold">2. Finance assumptions</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Deposit (UGX)
              <input
                value={deposit}
                onChange={(event) => setDeposit(event.currentTarget.value)}
                type="number"
                min="0"
                step="100000"
                inputMode="numeric"
                placeholder="0"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Provider-quoted annual rate (%)
              <input
                value={annualRate}
                onChange={(event) => setAnnualRate(event.currentTarget.value)}
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Finance fees (UGX)
              <input
                value={financeFees}
                onChange={(event) => setFinanceFees(event.currentTarget.value)}
                type="number"
                min="0"
                step="10000"
                inputMode="numeric"
                placeholder="0"
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Term (months)
              <input
                value={termMonths}
                onChange={(event) => setTermMonths(event.currentTarget.value)}
                type="number"
                min="1"
                max="360"
                step="1"
                inputMode="numeric"
                className={fieldClass}
              />
            </label>
            <p className="rounded-lg border border-[#e2d9e5] bg-[#fbf9fc] p-3 text-xs leading-5 text-[#716977] sm:col-span-2">
              This model applies the deposit to the vehicle and import costs,
              adds finance fees to the amount borrowed, and keeps registration,
              insurance and repairs as upfront costs. Confirm how a real lender
              structures each amount.
            </p>
          </div>
        </fieldset>
      </div>

      <div className="mt-7" aria-live="polite">
        {result ? (
          <div className="grid gap-5 rounded-2xl bg-[#171219] p-5 text-white sm:p-7 lg:grid-cols-[.85fr_1.15fr]">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#dbaedb] uppercase">
                Illustrative scenario
              </p>
              <p className="mt-3 text-3xl font-bold">
                {formatUGX(Math.round(result.monthlyPayment))}
                <span className="block text-sm font-medium text-white/60">
                  per month for {termMonths} months
                </span>
              </p>
              <p className="mt-4 text-sm leading-6 text-white/70">
                Estimated total paid:{" "}
                <strong className="text-white">
                  {formatUGX(Math.round(result.estimatedTotalPaid))}
                </strong>
              </p>
              <p className="mt-2 text-xs leading-5 text-white/55">
                Upfront deposit and ownership costs:{" "}
                {formatUGX(result.upfrontDue)}
              </p>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["Vehicle + import charges", result.purchaseAndImport],
                ["Upfront ownership costs", result.upfrontOwnershipCosts],
                ["Total before finance", result.totalBeforeFinance],
                ["Deposit", result.deposit],
                ["Amount financed incl. fees", result.amountFinanced],
                [
                  "Estimated finance interest",
                  Math.round(result.financeInterest),
                ],
              ].map(([label, value]) => (
                <div
                  key={label as string}
                  className="flex items-center justify-between gap-4 border-b border-white/10 pb-2"
                >
                  <dt className="text-white/60">{label as string}</dt>
                  <dd className="text-right font-bold">
                    {formatUGX(value as number)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <div className="flex gap-3 rounded-xl border border-[#e2d9e5] bg-[#fbf9fc] p-4 text-sm leading-6 text-[#625b67]">
            <Info
              size={18}
              className="mt-0.5 shrink-0 text-[#824882]"
              aria-hidden="true"
            />
            <p>
              Enter a positive whole-UGX vehicle price, valid non-negative
              costs, a deposit no larger than the vehicle plus import charges, a
              rate from 0–100% and a term from 1–360 months.
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-3xl text-xs leading-5 text-[#716977]">
          Planning estimate only. It excludes ongoing fuel, maintenance, tyres
          and future insurance changes, and it is not a tax assessment, lender
          quote, offer or credit approval.
        </p>
        <Link
          href="/finance"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold"
        >
          Finance questions <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

"use client"

import { Calculator, MessageCircle } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { formatUGX } from "./dealership-data"
import { whatsappHref } from "@/lib/contact"
import { financeAssumptions, monthlyRepayment, ugxNumber } from "@/lib/finance"

const terms = [12, 24, 36, 48, 60]

export function VehicleFinanceCalculator({
  price,
  title,
}: {
  price: number
  title: string
}) {
  const [depositPercent, setDepositPercent] = useState(
    financeAssumptions.depositPercent
  )
  const [months, setMonths] = useState(financeAssumptions.months)
  const [annualRate, setAnnualRate] = useState(financeAssumptions.annualRate)

  const deposit = Math.round((price * depositPercent) / 100)
  const principal = Math.max(price - deposit, 0)
  const monthly = monthlyRepayment(principal, annualRate, months)
  const totalInstalments = monthly * months
  const totalCost = deposit + totalInstalments

  const message = [
    `Hello, I'd like to discuss finance for the ${title} listed at ${formatUGX(price)}.`,
    `My estimate: deposit ${formatUGX(deposit)} (${depositPercent}%), term ${months} months, about ${formatUGX(Math.round(monthly))} per month at an assumed ${annualRate}% annual rate.`,
    "Please explain the provider, total repayment, fees and what you need from me. I understand this is an enquiry, not an approval.",
  ].join("\n")

  return (
    <section
      id="finance"
      className="rounded-2xl border border-[#e2d9e5] bg-white p-5 sm:p-7"
      aria-labelledby="vehicle-finance-heading"
    >
      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#824882] uppercase">
        <Calculator size={15} aria-hidden="true" /> Finance estimate
      </p>
      <h2 id="vehicle-finance-heading" className="mt-2 font-serif text-3xl">
        What could it cost per month?
      </h2>

      <div className="mt-5 rounded-xl bg-[#f6f3f7] p-4" aria-live="polite">
        <p className="text-xs font-bold tracking-wide text-[#716977] uppercase">
          Illustrative monthly payment
        </p>
        <p className="mt-1 text-3xl font-bold text-[#171219]">
          {formatUGX(Math.round(monthly))}{" "}
          <span className="text-sm font-medium text-[#716977]">/ month</span>
        </p>
        <p className="mt-1 text-xs leading-5 text-[#716977]">
          {depositPercent}% deposit ({formatUGX(deposit)}) over {months} months
          at an assumed {annualRate}% annual rate.
        </p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-[#625b67]">
            <label htmlFor="deposit-percent">Deposit</label>
            <span className="text-[#171219]">
              {depositPercent}% · {formatUGX(deposit)}
            </span>
          </div>
          <input
            id="deposit-percent"
            type="range"
            min={0}
            max={70}
            step={5}
            value={depositPercent}
            onChange={(event) =>
              setDepositPercent(Number(event.currentTarget.value))
            }
            className="mt-3 w-full accent-[#9e579e]"
          />
        </div>
        <fieldset>
          <legend className="text-xs font-bold text-[#625b67]">Term</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {terms.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setMonths(term)}
                aria-pressed={term === months}
                className={`min-h-10 rounded-full border px-3.5 text-xs font-bold transition ${term === months ? "border-[#171219] bg-[#171219] text-white" : "border-[#d4cad7] bg-white text-[#625b67] hover:border-[#9e579e]"}`}
              >
                {term} mo
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <details className="mt-5 rounded-xl border border-[#eee8f0] px-4 py-3">
        <summary className="cursor-pointer text-xs font-bold text-[#625b67]">
          Change the interest assumption
        </summary>
        <label className="mt-3 flex items-center gap-3 text-xs font-bold text-[#625b67]">
          Annual rate (%)
          <input
            type="number"
            min={0}
            max={60}
            step={0.5}
            value={annualRate}
            onChange={(event) =>
              setAnnualRate(
                Math.max(
                  0,
                  Math.min(60, Number(event.currentTarget.value) || 0)
                )
              )
            }
            className="min-h-10 w-24 rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]"
          />
        </label>
        <p className="mt-2 text-xs leading-5 text-[#716977]">
          Ask your finance provider for the rate that applies to you. Changing
          this only changes the illustration.
        </p>
      </details>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#eee8f0] pt-4 text-sm">
        <div>
          <dt className="text-xs text-[#716977]">Deposit</dt>
          <dd className="font-bold">{formatUGX(deposit)}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#716977]">Amount financed</dt>
          <dd className="font-bold">UGX {ugxNumber(principal)}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#716977]">Total of instalments</dt>
          <dd className="font-bold">UGX {ugxNumber(totalInstalments)}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#716977]">Total including deposit</dt>
          <dd className="font-bold">UGX {ugxNumber(totalCost)}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href={whatsappHref(message)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#171219] px-5 text-sm font-bold text-white transition hover:bg-[#6f3a70]"
        >
          <MessageCircle size={16} aria-hidden="true" /> Ask about this estimate
        </a>
        <Link
          href="/finance"
          className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
        >
          Finance guide
        </Link>
        <Link
          href={`/buying-tools?price=${price}&vehicle=${encodeURIComponent(title)}#cost-planner`}
          className="inline-flex min-h-11 items-center rounded-full border border-[#d4cad7] px-5 text-sm font-bold"
        >
          All-in cost plan
        </Link>
      </div>
      <p className="mt-4 text-xs leading-5 text-[#716977]">
        This is an illustrative reducing-balance calculation, not a lender
        quote, offer or approval. It excludes fees, insurance and any balloon
        payment. Confirm the deposit, rate, term and total repayment in writing
        with the finance provider.
      </p>
    </section>
  )
}

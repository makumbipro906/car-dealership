"use client"

import { useState } from "react"

const money = new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 })

export function FinanceEstimator() {
  const [price, setPrice] = useState("")
  const [deposit, setDeposit] = useState("")
  const [annualRate, setAnnualRate] = useState("")
  const [termMonths, setTermMonths] = useState("36")

  const carPrice = Number(price)
  const downPayment = Number(deposit || "0")
  const rate = Number(annualRate)
  const months = Number(termMonths)
  const valid = Number.isSafeInteger(carPrice) && carPrice > 0 &&
    Number.isSafeInteger(downPayment) && downPayment >= 0 && downPayment < carPrice &&
    Number.isFinite(rate) && rate >= 0 && rate <= 100 &&
    Number.isInteger(months) && months >= 1 && months <= 360
  const principal = valid ? carPrice - downPayment : 0
  const monthlyRate = rate / 100 / 12
  const monthly = valid
    ? monthlyRate === 0
      ? principal / months
      : principal * monthlyRate / (1 - (1 + monthlyRate) ** -months)
    : 0

  return (
    <section className="rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="finance-estimate-heading">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#824882]">Optional planning tool</p>
      <h2 id="finance-estimate-heading" className="mt-2 font-serif text-3xl">Estimate a monthly payment.</h2>
      <p className="mt-2 text-sm leading-6 text-[#716977]">Enter a rate quoted by a finance provider. This illustrative reducing-balance estimate is not a lender quote, approval or offer, and excludes fees and insurance.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-[#625b67]">Vehicle price (UGX)<input value={price} onChange={(event) => setPrice(event.currentTarget.value)} type="number" min="1" step="1000" inputMode="numeric" className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]" /></label>
        <label className="text-xs font-bold text-[#625b67]">Deposit (UGX)<input value={deposit} onChange={(event) => setDeposit(event.currentTarget.value)} type="number" min="0" step="1000" inputMode="numeric" className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]" /></label>
        <label className="text-xs font-bold text-[#625b67]">Annual interest rate quoted (%)<input value={annualRate} onChange={(event) => setAnnualRate(event.currentTarget.value)} type="number" min="0" max="100" step="0.01" inputMode="decimal" className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]" /></label>
        <label className="text-xs font-bold text-[#625b67]">Term (months)<input value={termMonths} onChange={(event) => setTermMonths(event.currentTarget.value)} type="number" min="1" max="360" step="1" className="mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] px-3 text-sm text-[#171219] outline-[#c98bc9]" /></label>
      </div>
      {valid && annualRate !== "" ? (
        <div className="mt-5 rounded-xl bg-[#f6f3f7] p-4" aria-live="polite">
          <p className="text-xs font-bold uppercase tracking-wide text-[#716977]">Illustrative estimate</p>
          <p className="mt-2 text-2xl font-bold text-[#171219]">UGX {money.format(monthly)} <span className="text-sm font-medium">per month</span></p>
          <p className="mt-1 text-xs text-[#716977]">Loan amount: UGX {money.format(principal)} · Total of estimated instalments: UGX {money.format(monthly * months)}</p>
        </div>
      ) : <p className="mt-4 text-xs text-[#716977]">Enter the vehicle price, provider-quoted annual rate and term to see an estimate.</p>}
    </section>
  )
}

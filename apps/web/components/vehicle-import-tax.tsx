"use client"

import { Calculator, Info, Printer } from "lucide-react"
import { useState } from "react"
import {
  calculateUgandaImportTax,
  formatUgx,
  inferImportVehicleClass,
  ugandaImportTaxRules,
  ugandaImportTaxSources,
  validateUgandaImportTaxInput,
  type ImportCurrency,
  type ImportVehicleClass,
  type UgandaImportTaxInput,
} from "@/lib/uganda-import-tax"

export type ImportTaxVehicleContext = {
  title: string
  year: number
  category: string
  fuel: string
  engineCapacityCc?: number
  seatingCapacity?: number
}

const controlClass = "mt-2 min-h-11 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm text-[#171219] outline-[#c98bc9]"
const labelClass = "text-xs font-bold text-[#625b67]"

function amount(value: string) {
  return value.trim() === "" ? 0 : Number(value)
}

export function VehicleImportTaxCalculator({ vehicle }: { vehicle?: ImportTaxVehicleContext }) {
  const currentYear = new Date().getFullYear()
  const [fob, setFob] = useState("")
  const [freight, setFreight] = useState("")
  const [insurance, setInsurance] = useState("")
  const [currency, setCurrency] = useState<ImportCurrency>("UGX")
  const [exchangeRate, setExchangeRate] = useState("")
  const [manufactureYear, setManufactureYear] = useState(String(vehicle?.year ?? currentYear - 5))
  const [importYear, setImportYear] = useState(String(currentYear))
  const [vehicleClass, setVehicleClass] = useState<ImportVehicleClass>(() => inferImportVehicleClass(vehicle?.category ?? "Passenger car", vehicle?.seatingCapacity))
  const [seats, setSeats] = useState(vehicle?.seatingCapacity ? String(vehicle.seatingCapacity) : "")
  const [grossVehicleWeight, setGrossVehicleWeight] = useState("")
  const [dutyRate, setDutyRate] = useState(String(ugandaImportTaxRules.importDutyRatePercent))
  const [additionalDuties, setAdditionalDuties] = useState("")
  const [additionalCosts, setAdditionalCosts] = useState("")
  const [includeDutiesInVat, setIncludeDutiesInVat] = useState(false)

  const input: UgandaImportTaxInput = {
    fobValue: amount(fob),
    freight: amount(freight),
    insurance: amount(insurance),
    currency,
    ugxPerCurrencyUnit: amount(exchangeRate),
    manufactureYear: Number(manufactureYear),
    importYear: Number(importYear),
    vehicleClass,
    seatingCapacity: seats === "" ? undefined : Number(seats),
    grossVehicleWeightKg:
      grossVehicleWeight === "" ? undefined : Number(grossVehicleWeight),
    importDutyRatePercent: amount(dutyRate),
    additionalDutiesUgx: amount(additionalDuties),
    additionalCostsUgx: amount(additionalCosts),
    includeAdditionalDutiesInVatBase: includeDutiesInVat,
  }
  const errors = validateUgandaImportTaxInput(input)
  const result = errors.length === 0 ? calculateUgandaImportTax(input) : null

  return (
    <section className="rounded-2xl border border-[#e2d9e5] bg-white p-5 shadow-[0_12px_34px_rgba(23,18,25,.06)] sm:p-7" aria-labelledby="import-tax-heading">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#824882]"><Calculator size={15} aria-hidden="true" /> Uganda import estimate</p>
      <h2 id="import-tax-heading" className="mt-2 font-serif text-3xl">Estimate duty, VAT and landed cost.</h2>
      <p className="mt-2 text-sm leading-6 text-[#716977]">Use the purchase value at origin, not a Uganda asking price. Figures update as you type and are estimates for planning, not a URA assessment or dealer offer.</p>

      {vehicle && (
        <div className="mt-5 rounded-xl border border-[#e4d6e6] bg-[#fbf7fb] p-4 text-sm">
          <p className="font-bold">{vehicle.title}</p>
          <p className="mt-1 text-xs leading-5 text-[#716977]">
            Prefilled from the listing: {vehicle.year}, {vehicle.category}, {vehicle.fuel}{vehicle.engineCapacityCc ? `, ${vehicle.engineCapacityCc.toLocaleString()} cc` : ""}. The listing price is deliberately not used as CIF.
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className={labelClass}>
          Vehicle value at origin — FOB
          <input value={fob} onChange={(event) => setFob(event.currentTarget.value)} type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 16000000" className={controlClass} />
        </label>
        <label className={labelClass}>
          International freight
          <input value={freight} onChange={(event) => setFreight(event.currentTarget.value)} type="number" min="0" step="any" inputMode="decimal" placeholder="0 if included in FOB" className={controlClass} />
        </label>
        <label className={labelClass}>
          International insurance
          <input value={insurance} onChange={(event) => setInsurance(event.currentTarget.value)} type="number" min="0" step="any" inputMode="decimal" placeholder="0 if included in FOB" className={controlClass} />
        </label>
        <label className={labelClass}>
          Currency for the three values above
          <select value={currency} onChange={(event) => setCurrency(event.currentTarget.value as ImportCurrency)} className={controlClass}>
            <option value="UGX">UGX</option>
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
            <option value="EUR">EUR</option>
          </select>
        </label>
        <label className={labelClass}>
          UGX per {currency}
          <input value={currency === "UGX" ? "1" : exchangeRate} onChange={(event) => setExchangeRate(event.currentTarget.value)} type="number" min="0" step="any" inputMode="decimal" disabled={currency === "UGX"} placeholder={currency === "UGX" ? "1" : "Enter current rate"} className={`${controlClass} disabled:bg-[#f6f3f7]`} />
        </label>
        <div className="rounded-lg bg-[#f6f3f7] px-3 py-3 text-xs leading-5 text-[#716977]">
          <span className="font-bold text-[#171219]">CIF</span> = FOB + freight + insurance, converted to UGX. Use URA&apos;s applicable exchange rate for an assessment.
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[#824882]">Vehicle details that change the estimate</legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className={labelClass}>Vehicle class<select value={vehicleClass} onChange={(event) => setVehicleClass(event.currentTarget.value as ImportVehicleClass)} className={controlClass}><option value="passenger">Passenger vehicle</option><option value="goods">Goods / commercial vehicle</option><option value="motorcycle">Motorcycle</option><option value="other">Other / special vehicle</option></select></label>
          <label className={labelClass}>Year of manufacture<input value={manufactureYear} onChange={(event) => setManufactureYear(event.currentTarget.value)} type="number" min="1900" max={importYear} step="1" inputMode="numeric" className={controlClass} /></label>
          <label className={labelClass}>Import year<input value={importYear} onChange={(event) => setImportYear(event.currentTarget.value)} type="number" min="2000" max="2100" step="1" inputMode="numeric" className={controlClass} /></label>
          <label className={labelClass}>Seats (optional)<input value={seats} onChange={(event) => setSeats(event.currentTarget.value)} type="number" min="1" max="100" step="1" inputMode="numeric" placeholder="e.g. 5" className={controlClass} /></label>
          {vehicleClass === "goods" && (
            <label className={labelClass}>
              Gross vehicle weight (kg)
              <input
                value={grossVehicleWeight}
                onChange={(event) => setGrossVehicleWeight(event.currentTarget.value)}
                type="number"
                min="1"
                max="100000"
                step="1"
                inputMode="numeric"
                placeholder="Check the vehicle plate or documents"
                className={controlClass}
              />
            </label>
          )}
        </div>
      </fieldset>

      <details className="mt-6 rounded-xl border border-[#e2d9e5] px-4 py-3">
        <summary className="cursor-pointer text-sm font-bold text-[#625b67]">Advanced rates, other duties and local costs</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>Import duty rate (%)<input value={dutyRate} onChange={(event) => setDutyRate(event.currentTarget.value)} type="number" min="0" max="100" step="0.1" inputMode="decimal" className={controlClass} /></label>
          <label className={labelClass}>Other duties / levies (UGX)<input value={additionalDuties} onChange={(event) => setAdditionalDuties(event.currentTarget.value)} type="number" min="0" step="1" inputMode="numeric" placeholder="Confirmed amount only" className={controlClass} /></label>
          <label className={labelClass}>Other local costs (UGX)<input value={additionalCosts} onChange={(event) => setAdditionalCosts(event.currentTarget.value)} type="number" min="0" step="1" inputMode="numeric" placeholder="Handling, registration, repairs…" className={controlClass} /></label>
        </div>
        <label className="mt-4 flex items-start gap-3 text-xs leading-5 text-[#625b67]">
          <input type="checkbox" checked={includeDutiesInVat} onChange={(event) => setIncludeDutiesInVat(event.currentTarget.checked)} className="mt-1 size-4 accent-[#9e579e]" />
          Include the manually entered other duties in the illustrative VAT base. Only use this if your clearing agent or URA confirms that treatment.
        </label>
        <p className="mt-3 text-xs leading-5 text-[#716977]">The 25% default covers many ordinary vehicle imports but not every tariff classification, exemption, EV policy or special scheme. Confirm the rate for your exact vehicle.</p>
      </details>

      {errors.length > 0 && (
        <div className="mt-6 rounded-xl border border-[#eccccc] bg-[#fff6f6] p-4" role="status">
          <p className="text-sm font-bold text-[#8e2c2c]">Check the inputs before relying on an estimate.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-[#7b3a3a]">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}

      {result && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#d8c5da] bg-[#171219] text-white" aria-live="polite">
          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#dbaedb]">Estimated landed cost</p>
              <p className="mt-2 text-3xl font-bold sm:text-4xl">{formatUgx(result.landedTotalUgx)}</p>
              <p className="mt-2 text-xs leading-5 text-white/60">CIF {formatUgx(result.cifUgx)} + import charges {formatUgx(result.taxTotalUgx)} + local costs {formatUgx(result.additionalCostsUgx)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:content-end">
              <div className="rounded-xl bg-white/8 p-3"><p className="text-[11px] text-white/60">Vehicle age</p><p className="mt-1 text-xl font-bold">{result.age} years</p></div>
              <div className="rounded-xl bg-white/8 p-3"><p className="text-[11px] text-white/60">Charges / CIF</p><p className="mt-1 text-xl font-bold">{result.effectiveTaxRatePercent.toFixed(1)}%</p></div>
            </div>
          </div>
          <div className="border-t border-white/10 bg-white p-5 text-[#171219] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-2xl">Estimated import charges</h3>
              <button type="button" onClick={() => window.print()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#d4cad7] px-4 text-xs font-bold transition hover:bg-[#f6f3f7]"><Printer size={14} aria-hidden="true" /> Print estimate</button>
            </div>
            <dl className="mt-4 divide-y divide-[#eee8f0]">
              {result.taxLines.map((line) => (
                <div key={line.key} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:gap-6">
                  <div><dt className="text-sm font-bold">{line.label}</dt><dd className="mt-0.5 text-xs text-[#716977]">{line.basis}{line.note ? ` · ${line.note}` : ""}</dd></div>
                  <dd className="text-sm font-bold sm:text-right">{formatUgx(line.amount)}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm font-bold">Total import charges</dt><dd className="text-lg font-bold">{formatUgx(result.taxTotalUgx)}</dd></div>
            </dl>
            <p className="mt-2 text-xs leading-5 text-[#716977]">This cash estimate includes withholding tax even though some or all of it may later be creditable. It is not a statement of final tax cost.</p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-5 rounded-xl border border-[#eee0c7] bg-[#fffaf0] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#6c5224]"><Info size={16} aria-hidden="true" /> What this estimate does not settle</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-5 text-[#715d36]">{result.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
        </div>
      )}

      <div className="mt-5 text-xs leading-5 text-[#716977]">
        <p>Core assumptions reviewed {ugandaImportTaxRules.reviewedOn}: 25% import duty, 18% VAT, 6% withholding, 1.5% infrastructure levy and 1% declaration fee. URA guidance lists a 50% environmental levy for passenger vehicles and 20% for goods vehicles and motorcycles aged 9–15 years. Passenger vehicles, motorcycles and goods vehicles under 4,000 kg are not allowed over 15 years; heavier goods vehicles may be allowed, but this calculator requires an official assessment for those cases.</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          {ugandaImportTaxSources.map((source) => <a key={source.href} href={source.href} target="_blank" rel="noreferrer" className="font-bold text-[#6f3a70] underline decoration-[#c98bc9] underline-offset-4">{source.label}</a>)}
        </div>
      </div>
    </section>
  )
}

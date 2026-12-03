export type ImportVehicleClass = "passenger" | "goods" | "motorcycle" | "other"
export type ImportCurrency = "UGX" | "USD" | "GBP" | "EUR"

export type UgandaImportTaxInput = {
  fobValue: number
  freight: number
  insurance: number
  currency: ImportCurrency
  ugxPerCurrencyUnit: number
  manufactureYear: number
  importYear: number
  vehicleClass: ImportVehicleClass
  seatingCapacity?: number
  grossVehicleWeightKg?: number
  importDutyRatePercent: number
  additionalDutiesUgx: number
  additionalCostsUgx: number
  includeAdditionalDutiesInVatBase: boolean
}

export type TaxLine = {
  key: "importDuty" | "vat" | "withholding" | "infrastructure" | "declaration" | "environmental" | "additional"
  label: string
  amount: number
  basis: string
  note?: string
}

export type UgandaImportTaxResult = {
  sourceValue: number
  cifUgx: number
  age: number
  eligible: boolean
  borderlineAge: boolean
  environmentalLevyRate: number
  vatBaseUgx: number
  taxLines: TaxLine[]
  taxTotalUgx: number
  additionalCostsUgx: number
  landedTotalUgx: number
  effectiveTaxRatePercent: number
  warnings: string[]
}

export const ugandaImportTaxRules = {
  reviewedOn: "2026-11-29",
  importDutyRatePercent: 25,
  vatRatePercent: 18,
  withholdingRatePercent: 6,
  infrastructureLevyRatePercent: 1.5,
  declarationFeeRatePercent: 1,
  passengerEnvironmentalLevyRatePercent: 50,
  goodsEnvironmentalLevyRatePercent: 20,
  motorcycleEnvironmentalLevyRatePercent: 20,
  environmentalLevyStartsAtAge: 9,
  maximumImportAge: 15,
} as const

export const ugandaImportTaxSources = [
  {
    label: "URA motor vehicle import tax calculator",
    href: "https://ura.go.ug/en/tax-calculators/",
  },
  {
    label: "URA import and export FAQs",
    href: "https://ura.go.ug/en/import-export-faqs/",
  },
  {
    label: "URA motor vehicle value guide",
    href: "https://ura.go.ug/en/motor-vehicle-value-guide/",
  },
  {
    label: "URA international trade taxes",
    href: "https://ura.go.ug/en/international-trade-taxes/",
  },
] as const

const ugxFormatter = new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 })

export function formatUgx(value: number) {
  return `UGX ${ugxFormatter.format(Math.round(value))}`
}

export function inferImportVehicleClass(category: string, seatingCapacity?: number): ImportVehicleClass {
  const value = category.toLowerCase()
  if (/motorcycle|motorbike|bike|scooter/.test(value)) return "motorcycle"
  if (/tractor|trailer|plant|ambulance/.test(value)) return "other"
  if (seatingCapacity && seatingCapacity >= 10) return "goods"
  if (/pickup|pick-up|lorry|truck|van|bus|minibus|coaster|goods|commercial/.test(value)) return "goods"
  return "passenger"
}

function validAmount(value: number, allowZero: boolean) {
  return Number.isFinite(value) && value <= 1_000_000_000_000_000 && (allowZero ? value >= 0 : value > 0)
}

export function validateUgandaImportTaxInput(input: UgandaImportTaxInput): string[] {
  const errors: string[] = []
  if (!validAmount(input.fobValue, false)) errors.push("Enter a positive vehicle value at origin (FOB).")
  if (!validAmount(input.freight, true)) errors.push("Freight must be zero or a positive amount.")
  if (!validAmount(input.insurance, true)) errors.push("Insurance must be zero or a positive amount.")
  if (!["UGX", "USD", "GBP", "EUR"].includes(input.currency)) errors.push("Choose a supported currency.")
  if (input.currency !== "UGX" && !validAmount(input.ugxPerCurrencyUnit, false)) {
    errors.push("Enter a positive UGX exchange rate for the selected currency.")
  }
  const exchangeRate = input.currency === "UGX" ? 1 : input.ugxPerCurrencyUnit
  if (Number.isFinite(exchangeRate) && (input.fobValue + input.freight + input.insurance) * exchangeRate > Number.MAX_SAFE_INTEGER) {
    errors.push("The converted CIF value is too large to calculate safely.")
  }
  if (!Number.isInteger(input.manufactureYear) || input.manufactureYear < 1900 || input.manufactureYear > input.importYear) {
    errors.push("Manufacture year must be a valid year no later than the import year.")
  }
  if (!Number.isInteger(input.importYear) || input.importYear < 2000 || input.importYear > 2100) {
    errors.push("Enter a valid import year between 2000 and 2100.")
  }
  if (!["passenger", "goods", "motorcycle", "other"].includes(input.vehicleClass)) errors.push("Choose a vehicle class.")
  if (input.seatingCapacity !== undefined && (!Number.isInteger(input.seatingCapacity) || input.seatingCapacity < 1 || input.seatingCapacity > 100)) {
    errors.push("Seating capacity must be a whole number between 1 and 100.")
  }
  if (
    input.grossVehicleWeightKg !== undefined &&
    (!Number.isInteger(input.grossVehicleWeightKg) ||
      input.grossVehicleWeightKg < 1 ||
      input.grossVehicleWeightKg > 100_000)
  ) {
    errors.push("Gross vehicle weight must be a whole number between 1 and 100,000 kg.")
  }
  if (input.vehicleClass === "goods" && input.grossVehicleWeightKg === undefined) {
    errors.push("Enter the goods vehicle's gross vehicle weight in kilograms.")
  }
  if (!validAmount(input.importDutyRatePercent, true) || input.importDutyRatePercent > 100) {
    errors.push("Import duty must be between 0% and 100%.")
  }
  if (!validAmount(input.additionalDutiesUgx, true)) errors.push("Additional duties and levies must be zero or a positive UGX amount.")
  if (!validAmount(input.additionalCostsUgx, true)) errors.push("Additional local costs must be zero or a positive UGX amount.")

  const age = input.importYear - input.manufactureYear
  if (age > ugandaImportTaxRules.maximumImportAge) {
    if (input.vehicleClass === "passenger" || input.vehicleClass === "motorcycle") {
      errors.push("URA guidance does not allow passenger vehicles or motorcycles over 15 years old to be imported.")
    } else if (
      input.vehicleClass === "goods" &&
      input.grossVehicleWeightKg !== undefined &&
      input.grossVehicleWeightKg < 4_000
    ) {
      errors.push("URA guidance does not allow goods vehicles under 4,000 kg gross vehicle weight over 15 years old to be imported.")
    } else if (
      input.vehicleClass === "goods" &&
      input.grossVehicleWeightKg !== undefined &&
      input.grossVehicleWeightKg >= 4_000
    ) {
      errors.push("URA guidance allows goods vehicles of 4,000 kg or more over 15 years old, but this calculator cannot estimate those cases. Get an official URA or clearing-agent assessment.")
    } else if (input.vehicleClass === "other") {
      errors.push("Eligibility for this special vehicle class over 15 years old must be confirmed with URA; this calculator cannot estimate it.")
    }
  }
  return errors
}

export function calculateUgandaImportTax(input: UgandaImportTaxInput): UgandaImportTaxResult | null {
  if (validateUgandaImportTaxInput(input).length > 0) return null

  const exchangeRate = input.currency === "UGX" ? 1 : input.ugxPerCurrencyUnit
  const sourceValue = input.fobValue + input.freight + input.insurance
  const cifUgx = Math.round(sourceValue * exchangeRate)
  const age = input.importYear - input.manufactureYear
  const environmentalLevyRate = age >= ugandaImportTaxRules.environmentalLevyStartsAtAge
    ? input.vehicleClass === "passenger"
      ? ugandaImportTaxRules.passengerEnvironmentalLevyRatePercent
      : input.vehicleClass === "goods"
        ? ugandaImportTaxRules.goodsEnvironmentalLevyRatePercent
        : input.vehicleClass === "motorcycle"
          ? ugandaImportTaxRules.motorcycleEnvironmentalLevyRatePercent
        : 0
    : 0

  const importDuty = Math.round(cifUgx * input.importDutyRatePercent / 100)
  const additionalDuties = Math.round(input.additionalDutiesUgx)
  const vatBaseUgx = cifUgx + importDuty + (input.includeAdditionalDutiesInVatBase ? additionalDuties : 0)
  const vat = Math.round(vatBaseUgx * ugandaImportTaxRules.vatRatePercent / 100)
  const withholding = Math.round(cifUgx * ugandaImportTaxRules.withholdingRatePercent / 100)
  const infrastructure = Math.round(cifUgx * ugandaImportTaxRules.infrastructureLevyRatePercent / 100)
  const declaration = Math.round(cifUgx * ugandaImportTaxRules.declarationFeeRatePercent / 100)
  const environmental = Math.round(cifUgx * environmentalLevyRate / 100)

  const taxLines: TaxLine[] = [
    {
      key: "importDuty",
      label: "Import duty",
      amount: importDuty,
      basis: `${input.importDutyRatePercent}% of CIF`,
    },
    {
      key: "vat",
      label: "VAT",
      amount: vat,
      basis: `18% of ${formatUgx(vatBaseUgx)}`,
      note: input.includeAdditionalDutiesInVatBase
        ? "Includes the additional duties entered below in the illustrative VAT base."
        : "Uses the URA worked-example base of CIF plus import duty.",
    },
    {
      key: "withholding",
      label: "Withholding tax",
      amount: withholding,
      basis: "6% of CIF",
      note: "May be creditable against eligible income-tax liabilities; confirm treatment with URA or your tax adviser.",
    },
    {
      key: "infrastructure",
      label: "Infrastructure levy",
      amount: infrastructure,
      basis: "1.5% of CIF",
    },
    {
      key: "declaration",
      label: "Import declaration fee",
      amount: declaration,
      basis: "1% of CIF",
    },
  ]

  if (environmental > 0) {
    const vehicleClassLabel =
      input.vehicleClass === "goods"
        ? "goods vehicle"
        : input.vehicleClass === "motorcycle"
          ? "motorcycle"
          : "passenger vehicle"
    taxLines.push({
      key: "environmental",
      label: "Environmental levy",
      amount: environmental,
      basis: `${environmentalLevyRate}% of CIF`,
      note: `Applied because the ${vehicleClassLabel} is ${age} years old at import.`,
    })
  }
  if (additionalDuties > 0) {
    taxLines.push({
      key: "additional",
      label: "Other duties and levies",
      amount: additionalDuties,
      basis: "Manual assessment amount",
      note: "Entered by you for excise, special classifications, exemptions or another confirmed charge.",
    })
  }

  const taxTotalUgx = taxLines.reduce((total, line) => total + line.amount, 0)
  const additionalCostsUgx = Math.round(input.additionalCostsUgx)
  const warnings = [
    "CIF is not the same as a Uganda retail asking price. URA may use its own valuation for a used vehicle.",
    "Excise and special vehicle classifications are not automatically calculated. Enter any confirmed amount under other duties and levies.",
    "VAT treatment can depend on the assessment and taxable base. The default follows URA's worked example; confirm the actual assessment.",
    "Port handling, clearing-agent fees, registration, number plates, local insurance, inspection, delivery, repairs and dealer margin are not included unless you add them as local costs.",
  ]
  if (age === ugandaImportTaxRules.maximumImportAge) {
    warnings.unshift("The vehicle is exactly 15 years old by year. The exact manufacture month may affect eligibility at the border.")
  }
  if (input.vehicleClass === "other") {
    warnings.push("No environmental-levy rate is assumed for this vehicle class. Confirm the applicable rate with URA.")
  }
  if (input.importDutyRatePercent !== ugandaImportTaxRules.importDutyRatePercent) {
    warnings.push(`A manual ${input.importDutyRatePercent}% import-duty rate is being used instead of the 25% default. Verify the tariff classification.`)
  }

  return {
    sourceValue,
    cifUgx,
    age,
    eligible: true,
    borderlineAge: age === ugandaImportTaxRules.maximumImportAge,
    environmentalLevyRate,
    vatBaseUgx,
    taxLines,
    taxTotalUgx,
    additionalCostsUgx,
    landedTotalUgx: cifUgx + taxTotalUgx + additionalCostsUgx,
    effectiveTaxRatePercent: taxTotalUgx / cifUgx * 100,
    warnings,
  }
}

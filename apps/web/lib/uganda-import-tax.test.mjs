import assert from "node:assert/strict"
import test from "node:test"
import {
  calculateUgandaImportTax,
  inferImportVehicleClass,
  validateUgandaImportTaxInput,
} from "./uganda-import-tax.ts"

const baseInput = {
  fobValue: 16_000_000,
  freight: 4_000_000,
  insurance: 0,
  currency: "UGX",
  ugxPerCurrencyUnit: 1,
  manufactureYear: 2021,
  importYear: 2026,
  vehicleClass: "passenger",
  seatingCapacity: 5,
  importDutyRatePercent: 25,
  additionalDutiesUgx: 0,
  additionalCostsUgx: 0,
  includeAdditionalDutiesInVatBase: false,
}

test("calculates the published CIF example with the URA worked-example VAT base", () => {
  const result = calculateUgandaImportTax(baseInput)
  assert.ok(result)
  assert.equal(result.cifUgx, 20_000_000)
  assert.equal(result.age, 5)
  assert.equal(result.environmentalLevyRate, 0)
  assert.deepEqual(
    Object.fromEntries(result.taxLines.map((line) => [line.key, line.amount])),
    {
      importDuty: 5_000_000,
      vat: 4_500_000,
      withholding: 1_200_000,
      infrastructure: 300_000,
      declaration: 200_000,
    },
  )
  assert.equal(result.taxTotalUgx, 11_200_000)
  assert.equal(result.landedTotalUgx, 31_200_000)
})

test("applies the passenger environmental levy from nine years", () => {
  const result = calculateUgandaImportTax({ ...baseInput, manufactureYear: 2017 })
  assert.ok(result)
  assert.equal(result.age, 9)
  assert.equal(result.environmentalLevyRate, 50)
  assert.equal(result.taxLines.find((line) => line.key === "environmental")?.amount, 10_000_000)
  assert.equal(result.landedTotalUgx, 41_200_000)
})

test("uses the lower goods-vehicle environmental levy", () => {
  const result = calculateUgandaImportTax({ ...baseInput, manufactureYear: 2016, vehicleClass: "goods", seatingCapacity: 3, grossVehicleWeightKg: 3500 })
  assert.ok(result)
  assert.equal(result.environmentalLevyRate, 20)
  assert.equal(result.taxLines.find((line) => line.key === "environmental")?.amount, 4_000_000)
})

test("applies the motorcycle environmental levy from nine years", () => {
  const result = calculateUgandaImportTax({
    ...baseInput,
    manufactureYear: 2017,
    vehicleClass: "motorcycle",
    seatingCapacity: 2,
  })
  assert.ok(result)
  assert.equal(result.environmentalLevyRate, 20)
  assert.equal(
    result.taxLines.find((line) => line.key === "environmental")?.amount,
    4_000_000,
  )
})

test("blocks passenger vehicles over fifteen years old", () => {
  const input = { ...baseInput, manufactureYear: 2010 }
  assert.ok(validateUgandaImportTaxInput(input).some((error) => error.includes("over 15 years")))
  assert.equal(calculateUgandaImportTax(input), null)
})

test("blocks motorcycles over fifteen years old", () => {
  const input = {
    ...baseInput,
    manufactureYear: 2010,
    vehicleClass: "motorcycle",
    seatingCapacity: 2,
  }
  assert.ok(
    validateUgandaImportTaxInput(input).some((error) =>
      error.includes("motorcycles over 15 years"),
    ),
  )
  assert.equal(calculateUgandaImportTax(input), null)
})

test("blocks over-age light goods vehicles and requires assessment for heavy goods vehicles", () => {
  const lightGoods = {
    ...baseInput,
    manufactureYear: 2010,
    vehicleClass: "goods",
    grossVehicleWeightKg: 3999,
  }
  assert.ok(
    validateUgandaImportTaxInput(lightGoods).some((error) =>
      error.includes("under 4,000 kg"),
    ),
  )

  const heavyGoods = { ...lightGoods, grossVehicleWeightKg: 4000 }
  assert.ok(
    validateUgandaImportTaxInput(heavyGoods).some((error) =>
      error.includes("cannot estimate those cases"),
    ),
  )
  assert.equal(calculateUgandaImportTax(heavyGoods), null)
})

test("requires valid gross vehicle weight for goods vehicles", () => {
  assert.ok(
    validateUgandaImportTaxInput({
      ...baseInput,
      vehicleClass: "goods",
    }).some((error) => error.includes("gross vehicle weight")),
  )
  assert.ok(
    validateUgandaImportTaxInput({
      ...baseInput,
      vehicleClass: "goods",
      grossVehicleWeightKg: 0,
    }).some((error) => error.includes("between 1 and 100,000 kg")),
  )
})

test("warns at the exact fifteen-year boundary", () => {
  const result = calculateUgandaImportTax({ ...baseInput, manufactureYear: 2011 })
  assert.ok(result)
  assert.equal(result.borderlineAge, true)
  assert.ok(result.warnings[0].includes("exact manufacture month"))
})

test("converts foreign CIF using the entered exchange rate", () => {
  const result = calculateUgandaImportTax({
    ...baseInput,
    fobValue: 4_000,
    freight: 800,
    insurance: 200,
    currency: "USD",
    ugxPerCurrencyUnit: 4_000,
  })
  assert.ok(result)
  assert.equal(result.cifUgx, 20_000_000)
  assert.equal(result.taxTotalUgx, 11_200_000)
})

test("can include manually confirmed duties in the illustrative VAT base", () => {
  const result = calculateUgandaImportTax({
    ...baseInput,
    additionalDutiesUgx: 1_000_000,
    includeAdditionalDutiesInVatBase: true,
  })
  assert.ok(result)
  assert.equal(result.vatBaseUgx, 26_000_000)
  assert.equal(result.taxLines.find((line) => line.key === "vat")?.amount, 4_680_000)
  assert.equal(result.taxLines.find((line) => line.key === "additional")?.amount, 1_000_000)
  assert.equal(result.landedTotalUgx, 32_380_000)
})

test("keeps local costs separate from import charges", () => {
  const result = calculateUgandaImportTax({ ...baseInput, additionalCostsUgx: 2_500_000 })
  assert.ok(result)
  assert.equal(result.taxTotalUgx, 11_200_000)
  assert.equal(result.additionalCostsUgx, 2_500_000)
  assert.equal(result.landedTotalUgx, 33_700_000)
})

test("infers vehicle classes without treating a pickup as a passenger car", () => {
  assert.equal(inferImportVehicleClass("SUV", 7), "passenger")
  assert.equal(inferImportVehicleClass("Pickup", 5), "goods")
  assert.equal(inferImportVehicleClass("Minibus", 14), "goods")
  assert.equal(inferImportVehicleClass("Motorcycle", 2), "motorcycle")
})

test("rejects missing values, invalid years and unsafe numeric input", () => {
  assert.ok(validateUgandaImportTaxInput({ ...baseInput, fobValue: 0 }).length > 0)
  assert.ok(validateUgandaImportTaxInput({ ...baseInput, currency: "USD", ugxPerCurrencyUnit: 0 }).length > 0)
  assert.ok(validateUgandaImportTaxInput({ ...baseInput, manufactureYear: 2027 }).length > 0)
  assert.ok(validateUgandaImportTaxInput({ ...baseInput, fobValue: Number.NaN }).length > 0)
  assert.ok(validateUgandaImportTaxInput({ ...baseInput, seatingCapacity: 0 }).length > 0)
})

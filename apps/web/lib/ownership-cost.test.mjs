import assert from "node:assert/strict"
import test from "node:test"
import { calculateOwnershipCost } from "./ownership-cost.ts"
import { monthlyRepayment } from "./finance.ts"

const baseInput = {
  vehiclePrice: 50_000_000,
  importCharges: 0,
  registrationAndLocalFees: 0,
  insuranceAndProtection: 0,
  immediateRepairsAndExtras: 0,
  deposit: 10_000_000,
  annualRatePercent: 18,
  financeFees: 0,
  termMonths: 48,
}

test("combines vehicle, import, ownership and finance costs without double counting", () => {
  const result = calculateOwnershipCost({
    ...baseInput,
    importCharges: 8_000_000,
    registrationAndLocalFees: 1_500_000,
    insuranceAndProtection: 2_000_000,
    immediateRepairsAndExtras: 3_000_000,
    financeFees: 500_000,
  })
  assert.ok(result)
  assert.equal(result.purchaseAndImport, 58_000_000)
  assert.equal(result.upfrontOwnershipCosts, 6_500_000)
  assert.equal(result.totalBeforeFinance, 64_500_000)
  assert.equal(result.amountFinanced, 48_500_000)
  assert.equal(result.monthlyPayment, monthlyRepayment(48_500_000, 18, 48))
  assert.equal(result.upfrontDue, 16_500_000)
  assert.equal(
    result.estimatedTotalPaid,
    result.upfrontDue + result.totalInstalments
  )
  assert.ok(result.financeInterest > 0)
})

test("handles a zero-rate scenario and a fully paid purchase", () => {
  const financed = calculateOwnershipCost({
    ...baseInput,
    annualRatePercent: 0,
  })
  assert.ok(financed)
  assert.equal(financed.monthlyPayment, 40_000_000 / 48)
  assert.equal(financed.financeInterest, 0)

  const cash = calculateOwnershipCost({ ...baseInput, deposit: 50_000_000 })
  assert.ok(cash)
  assert.equal(cash.amountFinanced, 0)
  assert.equal(cash.monthlyPayment, 0)
  assert.equal(cash.estimatedTotalPaid, 50_000_000)
})

test("keeps local ownership costs outside the financed vehicle balance", () => {
  const result = calculateOwnershipCost({
    ...baseInput,
    registrationAndLocalFees: 2_000_000,
    insuranceAndProtection: 1_000_000,
  })
  assert.ok(result)
  assert.equal(result.amountFinanced, 40_000_000)
  assert.equal(result.upfrontDue, 13_000_000)
  assert.equal(result.totalBeforeFinance, 53_000_000)
})

test("rejects invalid money, deposits, rates and terms", () => {
  assert.equal(calculateOwnershipCost({ ...baseInput, vehiclePrice: 0 }), null)
  assert.equal(
    calculateOwnershipCost({ ...baseInput, importCharges: -1 }),
    null
  )
  assert.equal(
    calculateOwnershipCost({ ...baseInput, deposit: 50_000_001 }),
    null
  )
  assert.equal(
    calculateOwnershipCost({ ...baseInput, annualRatePercent: Number.NaN }),
    null
  )
  assert.equal(
    calculateOwnershipCost({ ...baseInput, annualRatePercent: 101 }),
    null
  )
  assert.equal(calculateOwnershipCost({ ...baseInput, termMonths: 0 }), null)
  assert.equal(calculateOwnershipCost({ ...baseInput, financeFees: 1.5 }), null)
})

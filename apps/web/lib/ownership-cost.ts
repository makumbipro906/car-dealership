import { monthlyRepayment } from "./finance.ts"

export type OwnershipCostInput = {
  vehiclePrice: number
  importCharges: number
  registrationAndLocalFees: number
  insuranceAndProtection: number
  immediateRepairsAndExtras: number
  deposit: number
  annualRatePercent: number
  financeFees: number
  termMonths: number
}

export type OwnershipCostResult = {
  purchaseAndImport: number
  upfrontOwnershipCosts: number
  totalBeforeFinance: number
  deposit: number
  amountFinanced: number
  monthlyPayment: number
  totalInstalments: number
  financeInterest: number
  upfrontDue: number
  estimatedTotalPaid: number
}

function isMoney(value: number, allowZero = true) {
  return Number.isSafeInteger(value) && (allowZero ? value >= 0 : value > 0)
}

export function calculateOwnershipCost(
  input: OwnershipCostInput
): OwnershipCostResult | null {
  const moneyFields = [
    input.vehiclePrice,
    input.importCharges,
    input.registrationAndLocalFees,
    input.insuranceAndProtection,
    input.immediateRepairsAndExtras,
    input.deposit,
    input.financeFees,
  ]
  if (
    !isMoney(input.vehiclePrice, false) ||
    moneyFields.some((value) => !isMoney(value))
  )
    return null
  if (
    !Number.isFinite(input.annualRatePercent) ||
    input.annualRatePercent < 0 ||
    input.annualRatePercent > 100
  )
    return null
  if (
    !Number.isInteger(input.termMonths) ||
    input.termMonths < 1 ||
    input.termMonths > 360
  )
    return null

  const purchaseAndImport = input.vehiclePrice + input.importCharges
  if (
    !Number.isSafeInteger(purchaseAndImport) ||
    input.deposit > purchaseAndImport
  )
    return null

  const upfrontOwnershipCosts =
    input.registrationAndLocalFees +
    input.insuranceAndProtection +
    input.immediateRepairsAndExtras
  const totalBeforeFinance = purchaseAndImport + upfrontOwnershipCosts
  if (
    !Number.isSafeInteger(upfrontOwnershipCosts) ||
    !Number.isSafeInteger(totalBeforeFinance)
  )
    return null

  const amountFinanced = purchaseAndImport - input.deposit + input.financeFees
  if (!Number.isSafeInteger(amountFinanced)) return null

  const monthlyPayment =
    amountFinanced > 0
      ? monthlyRepayment(
          amountFinanced,
          input.annualRatePercent,
          input.termMonths
        )
      : 0
  const totalInstalments = monthlyPayment * input.termMonths
  const financeInterest = Math.max(0, totalInstalments - amountFinanced)
  const upfrontDue = input.deposit + upfrontOwnershipCosts
  const estimatedTotalPaid = upfrontDue + totalInstalments

  return {
    purchaseAndImport,
    upfrontOwnershipCosts,
    totalBeforeFinance,
    deposit: input.deposit,
    amountFinanced,
    monthlyPayment,
    totalInstalments,
    financeInterest,
    upfrontDue,
    estimatedTotalPaid,
  }
}

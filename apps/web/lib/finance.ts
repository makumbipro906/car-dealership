/**
 * Illustrative reducing-balance finance maths.
 * These figures are planning estimates only: not a lender quote, offer or
 * approval. Total cost of credit and fees vary by provider.
 */

export function monthlyRepayment(principal: number, annualRate: number, months: number) {
  if (!Number.isFinite(principal) || principal <= 0 || !Number.isFinite(months) || months <= 0) return 0
  const monthlyRate = annualRate / 100 / 12
  if (monthlyRate <= 0) return principal / months
  return (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months)
}

export function estimateMonthly(price: number, depositPercent = 20, annualRate = 18, months = 48) {
  const deposit = Math.round((price * depositPercent) / 100)
  const principal = Math.max(price - deposit, 0)
  return {
    deposit,
    principal,
    monthly: monthlyRepayment(principal, annualRate, months),
    total: monthlyRepayment(principal, annualRate, months) * months,
  }
}

const ugx = new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 })

export function ugxNumber(value: number) {
  return ugx.format(Math.round(value))
}

export const financeAssumptions = {
  annualRate: 18,
  depositPercent: 20,
  months: 48,
}

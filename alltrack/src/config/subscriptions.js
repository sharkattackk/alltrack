// Billing cycles as the backend knows them, plus how many occur per year
// so costs can be normalised to monthly / yearly totals.
export const BILLING_CYCLES = [
  { value: 'weekly', label: 'Weekly', perYear: 52 },
  { value: 'monthly', label: 'Monthly', perYear: 12 },
  { value: 'quarterly', label: 'Quarterly', perYear: 4 },
  { value: 'yearly', label: 'Yearly', perYear: 1 },
  { value: 'one_time', label: 'One time', perYear: 0 },
]

export const DEFAULT_CURRENCY = 'CAD'

export function billingCycleLabel(value) {
  return BILLING_CYCLES.find((c) => c.value === value)?.label ?? value
}

export function yearlyCost(subscription) {
  const cycle = BILLING_CYCLES.find((c) => c.value === subscription.billing_cycle)
  return Number(subscription.cost) * (cycle?.perYear ?? 0)
}

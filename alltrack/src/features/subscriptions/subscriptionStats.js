import { yearlyCost } from '../../config/subscriptions.js'

export default function computeSubscriptionStats(subscriptions) {
  const active = subscriptions.filter((s) => s.is_active)
  const paid = active.filter((s) => !s.is_free)
  const yearly = paid.reduce((sum, s) => sum + yearlyCost(s), 0)
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = paid
    .filter((s) => s.next_billing_date && s.next_billing_date >= today)
    .sort((a, b) => a.next_billing_date.localeCompare(b.next_billing_date))[0]

  return {
    monthlyTotal: yearly / 12,
    yearlyTotal: yearly,
    paidCount: paid.length,
    freeCount: subscriptions.filter((s) => s.is_free).length,
    totalCount: subscriptions.length,
    nextRenewal: upcoming ?? null,
  }
}

import { DEFAULT_CURRENCY } from '../../config/subscriptions.js'

// Shape of the form's controlled state. Text inputs stay strings so they remain controlled.
export const EMPTY_FORM = {
  company_name: '',
  cost: '',
  currency: DEFAULT_CURRENCY,
  billing_cycle: 'monthly',
  category: '',
  website_url: '',
  username: '',
  email: '',
  payment_method: '',
  start_date: '',
  next_billing_date: '',
  is_active: true,
  is_free: false,
  description: '',
  notes: '',
}

export function toFormValues(subscription) {
  if (!subscription) return EMPTY_FORM
  const values = { ...EMPTY_FORM }
  for (const key of Object.keys(EMPTY_FORM)) {
    const value = subscription[key]
    values[key] = value === null || value === undefined ? EMPTY_FORM[key] : value
  }
  values.cost = String(subscription.cost ?? '')
  return values
}

function blankToNull(value) {
  const trimmed = typeof value === 'string' ? value.trim() : value
  return trimmed === '' ? null : trimmed
}

export function toPayload(values) {
  return {
    company_name: values.company_name.trim(),
    cost: values.is_free ? '0' : values.cost.trim(),
    currency: values.currency.trim().toUpperCase(),
    billing_cycle: values.billing_cycle,
    category: blankToNull(values.category),
    website_url: blankToNull(values.website_url),
    username: blankToNull(values.username),
    email: blankToNull(values.email),
    payment_method: blankToNull(values.payment_method),
    start_date: blankToNull(values.start_date),
    next_billing_date: blankToNull(values.next_billing_date),
    is_active: Boolean(values.is_active),
    is_free: Boolean(values.is_free),
    description: blankToNull(values.description),
    notes: blankToNull(values.notes),
  }
}

export function validate(values) {
  const errors = {}
  if (!values.company_name.trim()) errors.company_name = 'Company name is required'
  if (!values.is_free) {
    const cost = Number(values.cost)
    if (values.cost.trim() === '' || Number.isNaN(cost)) errors.cost = 'Enter a cost'
    else if (cost < 0) errors.cost = 'Cost cannot be negative'
  }
  if (!/^[A-Za-z]{3}$/.test(values.currency.trim())) errors.currency = 'Use a 3-letter code'
  return errors
}

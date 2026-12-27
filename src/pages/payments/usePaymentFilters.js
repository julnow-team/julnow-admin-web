import { useUrlFilters } from '../../lib/useUrlFilters'

export const STATUSES = ['PENDING', 'PAID', 'FAILED']
export const PLANS = ['STARTER', 'PRO']

// A real day like 2026-12-01. Years before 2000 are a year that is still being typed (0002, 0202).
export function isDate(value) {
  if (!/^2\d{3}-\d{2}-\d{2}$/.test(value ?? '')) return false
  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

// The API refuses a range that ends before it starts
export function isWrongRange({ from, to }) {
  return Boolean(from && to && from > to)
}

const ALLOWED = { status: STATUSES, plan: PLANS, from: isDate, to: isDate }

// Filters of Payment history: ?from=2026-12-01&to=2026-12-27&status=PAID
export function usePaymentFilters() {
  return useUrlFilters(ALLOWED)
}

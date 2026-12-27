import { useUrlFilters } from '../../lib/useUrlFilters'

// The values each filter accepts. Anything else in the URL is ignored.
export const HEALTHS = ['HEALTHY', 'NEEDS_ACTION']
export const STATUSES = ['TRIALING', 'ACTIVE', 'PAST_DUE', 'EXPIRED']
export const PLANS = ['TRIAL', 'STARTER', 'PRO']
export const BILLINGS = ['PAID', 'UNPAID', 'PAST_DUE', 'FAILED']

const ALLOWED = { health: HEALTHS, status: STATUSES, plan: PLANS, billing: BILLINGS }

// Filters of the Subscriptions page: ?health=NEEDS_ACTION&plan=PRO&page=2
export function useSubscriptionFilters() {
  return useUrlFilters(ALLOWED)
}

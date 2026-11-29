import { useUrlFilters } from '../../lib/useUrlFilters'

// The values each filter accepts. Anything else in the URL is ignored.
export const ROLES = ['OWNER', 'TENANT', 'ADMIN']
export const STATUSES = ['ACTIVE', 'SUSPENDED']
export const TRUSTS = ['VERIFIED', 'FLAGGED', 'UNVERIFIED']
export const PLANS = ['TRIAL', 'STARTER', 'PRO', 'NONE']
export const BILLINGS = ['PAID', 'UNPAID', 'PAST_DUE', 'FAILED']

const ALLOWED = { role: ROLES, status: STATUSES, trust: TRUSTS, plan: PLANS, billing: BILLINGS }

// Filters of the Users page: ?role=OWNER&billing=PAST_DUE&page=2
export function useUserFilters() {
  return useUrlFilters(ALLOWED)
}

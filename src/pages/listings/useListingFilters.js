import { useUrlFilters } from '../../lib/useUrlFilters'

// The values each filter accepts. Anything else in the URL is ignored.
export const STATUSES = ['PENDING_REVIEW', 'CHANGES_REQUESTED', 'ACTIVE', 'PAUSED', 'REJECTED']
export const CATEGORIES = ['RENTAL', 'STAY', 'TRAVEL']
export const FLAGGED = ['true', 'false']
export const SORTS = ['newest', 'oldest']

const ALLOWED = { status: STATUSES, category: CATEGORIES, flagged: FLAGGED, sort: SORTS }

// Filters of the Listings page: ?status=PENDING_REVIEW&flagged=true&page=2
// An empty sort means newest, so the default page has a clean address.
export function useListingFilters() {
  return useUrlFilters(ALLOWED)
}

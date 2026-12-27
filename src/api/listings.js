import { apiClient, toQuery } from './client'

// filters: { page, size, q, status, category, flagged, sort }. Empty ones are not sent.
export async function getListings(filters) {
  return apiClient.get(`/api/admin/listings?${toQuery(filters)}`)
}

export async function getListingStats() {
  return apiClient.get('/api/admin/listings/stats')
}

export async function getListing(id) {
  return apiClient.get(`/api/admin/listings/${id}`)
}

// action is APPROVE, REQUEST_CHANGES, REJECT or PAUSE. reason is required for all but APPROVE.
export async function moderateListing(id, { action, reason }) {
  return apiClient.post(`/api/admin/listings/${id}/moderation`, { action, reason })
}

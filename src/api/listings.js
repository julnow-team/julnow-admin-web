import { apiClient } from './client'

// filters: { page, size, q, status, category, flagged, sort }. Empty ones are not sent.
export async function getListings(filters) {
  const query = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) query.set(key, value)
  })
  return apiClient.get(`/api/admin/listings?${query}`)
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

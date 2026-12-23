import { apiClient, USE_MOCK } from './client'
import { getUserStatsMock } from './mock/users'

// filters: { page, size, q, role, status, trust, plan, billing }. Empty ones are not sent.
export async function getUsers(filters) {
  const query = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) query.set(key, value)
  })
  return apiClient.get(`/api/admin/users?${query}`)
}

// The stats endpoint is not built yet. Without the mock there are no numbers and the page hides the cards.
export const HAS_USER_STATS = USE_MOCK

export async function getUserStats() {
  return HAS_USER_STATS ? getUserStatsMock() : null
}

// status is ACTIVE or SUSPENDED. reason is required for SUSPENDED.
export async function setUserStatus(id, { status, reason }) {
  return apiClient.patch(`/api/admin/users/${id}/status`, { status, reason })
}

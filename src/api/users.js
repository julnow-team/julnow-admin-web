import { apiClient, toQuery } from './client'

// filters: { page, size, q, role, status, trust, plan, billing }. Empty ones are not sent.
export async function getUsers(filters) {
  return apiClient.get(`/api/admin/users?${toQuery(filters)}`)
}

// Numbers for the cards, the alerts and the tab counts
export async function getUserStats() {
  return apiClient.get('/api/admin/users/stats')
}

// status is ACTIVE or SUSPENDED. reason is required for SUSPENDED.
export async function setUserStatus(id, { status, reason }) {
  return apiClient.patch(`/api/admin/users/${id}/status`, { status, reason })
}

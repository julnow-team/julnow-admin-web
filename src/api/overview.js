import { apiClient } from './client'

// The listing numbers of the Overview come from getListingStats in listings.js
export async function getAuthStats() {
  return apiClient.get('/api/admin/auth/stats')
}

export async function getBookingStats() {
  return apiClient.get('/api/admin/bookings/stats')
}

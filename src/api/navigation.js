import { apiClient } from './client'

// The logged in admin, loaded fresh: { fullName, username, roleCode, roleName, avatarUrl, permissions }
export async function getCurrentAdmin() {
  return apiClient.get('/api/admin/me')
}

// Mock only until there is an endpoint (see docs/api-contract.md "Current admin and sidebar counts")
export async function getNavCounts() {
  return { flaggedListings: 7, openCases: 34 }
}

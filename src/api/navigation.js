import { apiClient } from './client'

// The logged in admin, loaded fresh: { fullName, username, roleCode, roleName, avatarUrl, permissions }
export async function getCurrentAdmin() {
  return apiClient.get('/api/admin/me')
}

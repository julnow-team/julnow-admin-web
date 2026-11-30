import { apiClient } from './client'

// The login always uses the real API (no mock), see docs/api-contract.md "Login and MFA"

// Step 1: username or email, and the password. Sends a code by email.
// Returns { mfaToken, expiresIn, resendAfter } (seconds)
export async function login({ login, password }) {
  return apiClient.post('/api/admin/auth/login', { login, password })
}

// Step 2: the 6 digit code. Returns { accessToken, admin }
export async function verifyMfa({ mfaToken, code }) {
  return apiClient.post('/api/admin/auth/mfa', { mfaToken, code })
}

// New code and a new 5 minutes. Returns { expiresIn, resendAfter }
export async function resendMfa({ mfaToken }) {
  return apiClient.post('/api/admin/auth/mfa/resend', { mfaToken })
}

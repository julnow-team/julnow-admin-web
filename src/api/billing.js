import { ApiError, apiClient, toQuery } from './client'

// Subscriptions, invoices and plans of the admin (auth-service)

// The id comes from the address bar. A word like "stats" would call another endpoint, so only digits are sent.
function getById(path, id) {
  if (!/^\d+$/.test(id)) return Promise.reject(new ApiError({ status: 404, code: 'NOT_FOUND' }))
  return apiClient.get(`${path}/${id}`)
}

// filters: { page, size, q, health, status, plan, billing }
export async function getSubscriptions(filters) {
  return apiClient.get(`/api/admin/auth/subscriptions?${toQuery(filters)}`)
}

export async function getSubscriptionStats() {
  return apiClient.get('/api/admin/auth/subscriptions/stats')
}

export async function getSubscription({ id }) {
  return getById('/api/admin/auth/subscriptions', id)
}

// filters: { page, size, q, status, plan, from, to }
export async function getInvoices(filters) {
  return apiClient.get(`/api/admin/auth/invoices?${toQuery(filters)}`)
}

// dates: { from, to }, the same as in the list
export async function getInvoiceStats(dates) {
  return apiClient.get(`/api/admin/auth/invoices/stats?${toQuery(dates)}`)
}

export async function getInvoice({ id }) {
  return getById('/api/admin/auth/invoices', id)
}

export async function getPlans() {
  return apiClient.get('/api/admin/auth/plans')
}

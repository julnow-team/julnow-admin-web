import { wait } from './wait'

// Numbers for the cards and alerts only, until GET /api/admin/users/stats is built.
// The list and suspend use the real API, so these do not match the list.
export async function getUserStatsMock() {
  await wait()
  return {
    asOf: new Date().toISOString(),
    totalUsers: { value: 40, change: 8.2 },
    tenants: { value: 25, change: 7.9 },
    owners: { value: 12, change: 9.6 },
    paidSubscriptions: { value: 5, change: 8.7, onTrial: 2 },
    lateOwners: { value: 2, graceDays: 3 },
    suspendedUsers: 4,
  }
}

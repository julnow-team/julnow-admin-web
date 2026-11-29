// What an admin can do to a listing, by its status (the same table as in docs/api-contract.md)
const ACTIONS = {
  PENDING_REVIEW: ['APPROVE', 'REQUEST_CHANGES', 'REJECT'],
  ACTIVE: ['PAUSE', 'REJECT'],
  CHANGES_REQUESTED: ['REJECT'],
  PAUSED: ['APPROVE'],
  REJECTED: [],
}

const VARIANTS = { APPROVE: 'primary', REQUEST_CHANGES: 'secondary', REJECT: 'danger', PAUSE: 'secondary' }

export function actionsFor(status) {
  return ACTIONS[status] ?? []
}

// APPROVE on a paused listing is shown as "Reactivate". The API action is the same.
export function actionName(status, action) {
  return status === 'PAUSED' && action === 'APPROVE' ? 'REACTIVATE' : action
}

export function actionVariant(action) {
  return VARIANTS[action]
}

// Reject, request changes and pause need a reason. Approve and reactivate do not.
export function needsReason(action) {
  return action !== 'APPROVE'
}

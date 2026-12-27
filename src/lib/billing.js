// Texts and rules for plans and subscriptions, used by the Users and the billing pages.
// Pass the t function from useI18n.
import { daysLeft, formatDate, formatDateTime } from './format'

// The text for a code from the API. A code we don't know yet gets the fallback text.
export function codeText(t, prefix, code, fallbackKey = 'billing.unknown') {
  const key = `${prefix}.${code}`
  const text = t(key)
  return text === key ? t(fallbackKey) : text
}

// The plan name comes from our text for the code. A plan added later falls back to the name from the API.
export function planName(t, code, name) {
  const key = `users.planName.${code}`
  const text = t(key)
  return text === key ? (name ?? code) : text
}

// "Late · 2 days left" for a PAST_DUE plan
export function lateText(t, graceUntil) {
  const days = daysLeft(graceUntil)
  return t(days === 1 ? 'users.planLine.PAST_DUE_ONE' : 'users.planLine.PAST_DUE', { days })
}

// The status an admin sees. It is not only subscriptions.status:
// a suspended owner, a cancel and an unpaid end have their own.
export function subscriptionState(subscription) {
  const { owner, status, cancelAtPeriodEnd } = subscription
  if (owner.status === 'SUSPENDED') return { code: 'SUSPENDED', tone: 'danger' }
  if (status === 'PAST_DUE') return { code: 'PAST_DUE', tone: 'warning' }
  if (status === 'EXPIRED') return { code: 'UNPAID', tone: 'danger' }
  if (cancelAtPeriodEnd) return { code: 'CANCELLED', tone: 'neutral' }

  const tones = { ACTIVE: 'success', TRIALING: 'info', CANCELLED: 'neutral' }
  return { code: status, tone: tones[status] }
}

// The date line of a subscription: pay by, ended, ends or renews
export function renewalText(t, subscription) {
  const { owner, status, endsAt, graceUntil, cancelAtPeriodEnd } = subscription
  // A suspended owner is never charged, so the plan only ends
  const suspended = owner.status === 'SUSPENDED'
  if (status === 'PAST_DUE') {
    return t(suspended ? 'users.planLine.CANCELLED' : 'billing.payBy', { date: formatDateTime(graceUntil) })
  }
  if (status === 'EXPIRED') return t('users.planLine.EXPIRED', { date: formatDate(endsAt) })
  if (suspended || cancelAtPeriodEnd || status === 'CANCELLED') {
    return t('users.planLine.CANCELLED', { date: formatDate(endsAt) })
  }
  return t(status === 'TRIALING' ? 'billing.trialEnds' : 'users.planLine.ACTIVE', { date: formatDate(endsAt) })
}

const CARD_BRANDS = { VISA: 'Visa', MASTERCARD: 'Mastercard' }

export function cardText(t, card) {
  return card ? `${CARD_BRANDS[card.brand] ?? card.brand} •• ${card.last4}` : t('billing.noCard')
}

import { errorText } from '../../lib/errorText'

// Text helpers for the Listings page. Pass the t function from useI18n.

// The name of a subcategory comes from our text for the code. An unknown code shows the code itself.
export function subcategoryName(code, t) {
  const key = `listings.sub.${code}`
  const text = t(key)
  return text === key ? code : text
}

// The label of one flag: "Duplicate photos", "Price +43%", "Banned phone"
export function flagText(flag, t) {
  return t(`listings.flag.${flag.type}`, { percent: flag.percentAboveAverage })
}

// The message for an error of the listing endpoints. Other errors use the shared texts.
export function listingErrorText(error, t) {
  switch (error.code) {
    case 'REASON_TOO_LONG':
      return t('listings.error.reasonTooLong')
    case 'LISTING_NOT_FOUND':
      return t('listings.error.notFound')
    case 'STATUS_INVALID':
      return t('listings.error.statusInvalid')
    case 'PLAN_REQUIRED':
      return t('listings.error.planRequired')
    case 'LISTING_LIMIT':
      return t('listings.error.listingLimit')
    case 'OWNER_SUSPENDED':
      return t('listings.error.ownerSuspended')
    case 'AUTH_SERVICE_UNAVAILABLE':
      return t('listings.error.authDown')
    default:
      return errorText(error, t)
  }
}

// These errors mean the listing changed under us, so the page loads it again
export function isStale(error) {
  return error.code === 'STATUS_INVALID' || error.code === 'LISTING_NOT_FOUND'
}

// The message for an ApiError, chosen from its `code` so it follows the language.
// Pass the t function from useI18n.
export function errorText(error, t) {
  switch (error.code) {
    case 'LOGIN_INVALID':
      return t('login.error.invalid')
    case 'ACCOUNT_SUSPENDED':
      return t('login.error.suspended')
    case 'ACCOUNT_EXPIRED':
      return t('login.error.expired')
    case 'MFA_INVALID':
      return t('mfa.error.invalid', { count: error.attemptsLeft })
    case 'MFA_LOCKED':
      return t('mfa.error.locked')
    case 'MFA_EXPIRED':
      return t('mfa.error.expired')
    case 'MFA_RESEND_TOO_SOON':
      return t('mfa.error.resendTooSoon', { seconds: error.retryAfter })
    case 'REASON_REQUIRED':
      return t('users.error.reasonRequired')
    case 'FORBIDDEN':
      return t('error.forbidden')
    case 'USER_NOT_FOUND':
      return t('users.error.notFound')
    case 'SESSION_EXPIRED':
      return t('login.sessionExpired')
    case 'UNAUTHORIZED':
      return t('error.unauthorized')
    case 'VALIDATION_FAILED':
    case 'STATUS_INVALID':
      return t('error.validation')
    case 'INTERNAL_ERROR':
      return t('error.server')
    case 'NETWORK':
      return t('error.network')
    default:
      return t('error.unknown')
  }
}

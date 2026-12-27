import { clearSession, loadSession } from '../lib/session'

const baseUrl = import.meta.env.VITE_API_URL

// Uploaded photos come as a path like /api/listings/photos/x.jpg, so they need the Gateway URL in front
export function photoUrl(url) {
  return url?.startsWith('/') ? `${baseUrl}${url}` : url
}

// The login steps. They are public, so they never send the token and their 401 never ends the session.
const LOGIN_PATHS = ['/api/admin/auth/login', '/api/admin/auth/mfa', '/api/admin/auth/mfa/resend']

// The auth state (src/lib/auth.jsx) sets this. It is called when a logged in request gets 401,
// so the session ends and the router sends the admin to /login, without reloading the page.
let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

// The admin layout sets this to show a short message when loading data answers 403 FORBIDDEN.
// Only for GET: dialogs that save something show their own message.
let forbiddenHandler = null

export function setForbiddenHandler(handler) {
  forbiddenHandler = handler
}

// The query of a list call. Empty filters are not sent.
export function toQuery(filters) {
  const query = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) query.set(key, value)
  })
  return query
}

// An error from the API, or from the network. The page chooses the message from `code`
// (like MFA_INVALID), and `detail` is only a fallback text from the server.
export class ApiError extends Error {
  constructor({ status = 0, code = 'UNKNOWN', detail, attemptsLeft, retryAfter }) {
    super(detail ?? code)
    this.status = status
    this.code = code
    this.detail = detail
    this.attemptsLeft = attemptsLeft
    this.retryAfter = retryAfter
  }
}

// Some answers have no code, like the Gateway 503 when a service is not running
function codeFromStatus(status) {
  if (status === 401) return 'UNAUTHORIZED'
  if (status === 403) return 'FORBIDDEN'
  if (status >= 500) return 'INTERNAL_ERROR'
  return 'UNKNOWN'
}

async function request(path, options = {}) {
  const isLogin = LOGIN_PATHS.includes(path)
  const token = isLogin ? null : loadSession()?.accessToken
  let response

  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError({ code: 'NETWORK' })
  }

  if (!response.ok) {
    const problem = await response.json().catch(() => ({}))
    const error = new ApiError({
      status: response.status,
      code: problem.code ?? codeFromStatus(response.status),
      detail: problem.detail,
      attemptsLeft: problem.attemptsLeft,
      retryAfter: Number(response.headers.get('Retry-After')) || undefined,
    })

    // 401 ends the session only when the request carried a token.
    // Skip it when the admin already logged out or logged in again while this request was running.
    if (response.status === 401 && token && loadSession()?.accessToken === token) {
      clearSession()
      unauthorizedHandler?.()
    }
    if (response.status === 403 && error.code === 'FORBIDDEN' && token && (options.method ?? 'GET') === 'GET') {
      forbiddenHandler?.(error)
    }
    throw error
  }

  return response.status === 204 ? null : response.json()
}

export const apiClient = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
}

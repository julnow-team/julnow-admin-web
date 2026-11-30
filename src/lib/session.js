// The logged in admin: { accessToken, admin }. Kept in sessionStorage, so F5 keeps the login
// and closing the tab ends it. Never in localStorage.
const KEY = 'julnow-session'

// Same session in memory, used when the browser blocks storage (then F5 logs out)
let current = null

export function loadSession() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? current
  } catch {
    return current
  }
}

export function saveSession(session) {
  current = session
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session))
  } catch {
    // storage is blocked, the copy in memory is used
  }
}

export function clearSession() {
  current = null
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

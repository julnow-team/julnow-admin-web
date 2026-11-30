import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { login as loginRequest, resendMfa, verifyMfa } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { getCurrentAdmin } from '../api/navigation'
import { clearSession, loadSession, saveSession } from './session'

// Who is logged in, and the MFA step between the password and the code.
// The session is in sessionStorage (src/lib/session.js), the MFA step only in memory.
const AuthContext = createContext(null)

// Used when the server does not tell the times (seconds)
const DEFAULT_EXPIRES_IN = 300
const DEFAULT_RESEND_AFTER = 60

// When the code ends and when a new one can be asked (timestamps in ms)
function codeTimes(result) {
  return {
    expiresAt: Date.now() + (result.expiresIn ?? DEFAULT_EXPIRES_IN) * 1000,
    resendAt: Date.now() + (result.resendAfter ?? DEFAULT_RESEND_AFTER) * 1000,
  }
}

export function AuthProvider({ children }) {
  // { accessToken, admin } when logged in, otherwise null
  const [session, setSession] = useState(loadSession)
  // After the password is accepted: { mfaToken, login, from, expiresAt, resendAt }
  const [pendingMfa, setPendingMfa] = useState(null)
  // true after a 401 ended the session, the login page then says so
  const [sessionExpired, setSessionExpired] = useState(false)

  // A 401 on a logged in request ends the session (the api client already cleared the storage).
  // The guard in App.jsx then sends the admin to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSessionExpired(true)
      setSession(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  // With a saved session, load the admin again: the role or permissions may have changed.
  // A 401 is handled by the api client. Other errors (no network) keep the saved admin.
  useEffect(() => {
    const saved = loadSession()
    if (!saved) return
    let ignore = false

    getCurrentAdmin()
      .then((admin) => {
        // Skip it if the admin logged out or logged in again in the meantime
        if (ignore || loadSession()?.accessToken !== saved.accessToken) return
        const fresh = { accessToken: saved.accessToken, admin }
        saveSession(fresh)
        setSession(fresh)
      })
      .catch(() => {})

    return () => {
      ignore = true
    }
  }, [])

  // `loginName` is the username or email. `from` is the page the admin wanted before the login,
  // we go back there after the code.
  const login = useCallback(async ({ loginName, password, from }) => {
    const result = await loginRequest({ login: loginName, password })
    setPendingMfa({ mfaToken: result.mfaToken, login: loginName, from, ...codeTimes(result) })
  }, [])

  const verify = useCallback(
    async (code) => {
      const { accessToken, admin } = await verifyMfa({ mfaToken: pendingMfa.mfaToken, code })
      saveSession({ accessToken, admin })
      setSession({ accessToken, admin })
      setSessionExpired(false)
      // The code is used up. Only `from` stays, so the MFA page knows where to go.
      setPendingMfa({ from: pendingMfa.from })
    },
    [pendingMfa],
  )

  const resend = useCallback(async () => {
    try {
      const result = await resendMfa({ mfaToken: pendingMfa.mfaToken })
      setPendingMfa({ ...pendingMfa, ...codeTimes(result) })
    } catch (error) {
      // Asked too soon: keep our countdown in step with the server
      if (error.code === 'MFA_RESEND_TOO_SOON' && error.retryAfter) {
        setPendingMfa({ ...pendingMfa, resendAt: Date.now() + error.retryAfter * 1000 })
      }
      throw error
    }
  }, [pendingMfa])

  const cancelLogin = useCallback(() => setPendingMfa(null), [])

  // No API call yet, the logout API is P2
  const logout = useCallback(() => {
    clearSession()
    setSession(null)
    setSessionExpired(false)
    setPendingMfa(null)
  }, [])

  // Used to hide menus and buttons. The backend checks the permission again.
  const can = useCallback((permission) => Boolean(session?.admin.permissions?.includes(permission)), [session])

  const value = useMemo(
    () => ({
      isLoggedIn: session !== null,
      admin: session?.admin ?? null,
      sessionExpired,
      can,
      pendingMfa,
      login,
      verify,
      resend,
      cancelLogin,
      logout,
    }),
    [session, sessionExpired, can, pendingMfa, login, verify, resend, cancelLogin, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// The hook lives next to its provider on purpose
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

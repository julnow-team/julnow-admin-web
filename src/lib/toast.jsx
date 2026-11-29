import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import Toast from '../components/Toast'

const SHOW_MS = 4000
const ToastContext = createContext(null)

// One message at a time: a new one replaces the old one. It closes by itself after a few seconds.
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, tone = 'success') => setToast({ id: Date.now(), message, tone }), [])
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(closeToast, SHOW_MS)
    return () => clearTimeout(timer)
  }, [toast, closeToast])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && <Toast key={toast.id} message={toast.message} tone={toast.tone} onClose={closeToast} />}
    </ToastContext.Provider>
  )
}

// useToast() gives a function: const showToast = useToast(); showToast(t('users.toast.suspended', { name }))
// A second argument "danger" shows it as an error.
// The hook lives next to its provider on purpose
// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext)
}

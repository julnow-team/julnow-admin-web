import { useAuth } from '../lib/auth'
import NoPermissionPage from '../pages/NoPermissionPage'

// Shows the page only when the admin has the permission, for example when the URL is typed by hand
export default function RequirePermission({ permission, children }) {
  const { can } = useAuth()
  return can(permission) ? children : <NoPermissionPage />
}

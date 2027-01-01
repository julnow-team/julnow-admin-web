import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout'
import RequireAuth from './components/RequireAuth'
import RequirePermission from './components/RequirePermission'
import ComingSoonPage from './pages/ComingSoonPage'
import LoginPage from './pages/login/LoginPage'
import MfaPage from './pages/login/MfaPage'
import ListingsPage from './pages/listings/ListingsPage'
import PlaceholderPage from './pages/PlaceholderPage'
import OverviewPage from './pages/overview/OverviewPage'
import InvoicePage from './pages/payments/InvoicePage'
import PaymentsPage from './pages/payments/PaymentsPage'
import PlansPage from './pages/plans/PlansPage'
import SubscriptionPage from './pages/subscriptions/SubscriptionPage'
import SubscriptionsPage from './pages/subscriptions/SubscriptionsPage'
import UsersPage from './pages/users/UsersPage'

// The demo page is only for developers. In a production build this line is removed.
const ComponentsDemo = import.meta.env.DEV ? lazy(() => import('./pages/dev/ComponentsDemo')) : null

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/verify" element={<MfaPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          {/* The permissions must match the menu in Sidebar.jsx */}
          <Route index element={<RequirePermission permission="OVERVIEW_VIEW"><OverviewPage /></RequirePermission>} />
          <Route path="users" element={<RequirePermission permission="USERS_VIEW"><UsersPage /></RequirePermission>} />
          <Route
            path="listings"
            element={<RequirePermission permission="LISTINGS_VIEW"><ListingsPage /></RequirePermission>}
          />
          <Route
            path="subscriptions"
            element={<RequirePermission permission="PAYMENTS_VIEW"><SubscriptionsPage /></RequirePermission>}
          />
          <Route
            path="subscriptions/:id"
            element={<RequirePermission permission="PAYMENTS_VIEW"><SubscriptionPage /></RequirePermission>}
          />
          <Route
            path="subscriptions/payments"
            element={<RequirePermission permission="PAYMENTS_VIEW"><PaymentsPage /></RequirePermission>}
          />
          <Route
            path="subscriptions/payments/:id"
            element={<RequirePermission permission="PAYMENTS_VIEW"><InvoicePage /></RequirePermission>}
          />
          <Route
            path="reports"
            element={
              <RequirePermission permission="REPORTS_MANAGE">
                <ComingSoonPage titleKey="nav.reports" />
              </RequirePermission>
            }
          />
          <Route
            path="analytics"
            element={
              <RequirePermission permission="OVERVIEW_VIEW">
                <PlaceholderPage titleKey="nav.analytics" />
              </RequirePermission>
            }
          />
          <Route
            path="settings"
            element={
              <RequirePermission permission="SETTINGS_MANAGE">
                <PlaceholderPage titleKey="nav.settings" />
              </RequirePermission>
            }
          />
          <Route
            path="settings/plans"
            element={<RequirePermission permission="PAYMENTS_VIEW"><PlansPage /></RequirePermission>}
          />
          <Route
            path="settings/audit"
            element={
              <RequirePermission permission="SETTINGS_MANAGE">
                <ComingSoonPage
                  titleKey="audit.title"
                  breadcrumb={[{ labelKey: 'nav.settings', to: '/settings' }, { labelKey: 'audit.crumb' }]}
                />
              </RequirePermission>
            }
          />
          {ComponentsDemo && (
            <Route
              path="dev/components"
              element={
                <Suspense fallback={null}>
                  <ComponentsDemo />
                </Suspense>
              }
            />
          )}
        </Route>
      </Route>
    </Routes>
  )
}

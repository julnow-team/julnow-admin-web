import { NavLink, useLocation } from 'react-router-dom'
import { ChartNoAxesColumn, CreditCard, House, LayoutGrid, LogOut, Settings, Shield, Tags, Users } from 'lucide-react'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import Avatar from '../Avatar'
import Logo from '../Logo'

// `permission` must match the route in App.jsx. An item is hidden when the admin does not have it.
const MAIN_ITEMS = [
  { to: '/', labelKey: 'nav.overview', icon: LayoutGrid, end: true, permission: 'OVERVIEW_VIEW' },
  { to: '/users', labelKey: 'nav.users', icon: Users, permission: 'USERS_VIEW' },
  { to: '/listings', labelKey: 'nav.listings', icon: House, permission: 'LISTINGS_VIEW' },
  { to: '/subscriptions', labelKey: 'nav.subscriptions', icon: CreditCard, permission: 'PAYMENTS_VIEW' },
  { to: '/reports', labelKey: 'nav.reports', icon: Shield, permission: 'REPORTS_MANAGE' },
  { to: '/analytics', labelKey: 'nav.analytics', icon: ChartNoAxesColumn, permission: 'OVERVIEW_VIEW' },
]

const SYSTEM_ITEMS = [
  { to: '/settings/plans', labelKey: 'nav.plans', icon: Tags, permission: 'PAYMENTS_VIEW' },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings, end: true, also: '/settings/audit', permission: 'SETTINGS_MANAGE' },
]

function NavItem({ item }) {
  const { t } = useI18n()
  const Icon = item.icon
  // A sub page without its own menu item keeps this one active
  const { pathname } = useLocation()

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex h-[38px] items-center gap-3 rounded-md px-3 text-sm ${
          isActive || pathname === item.also ? 'bg-primary-subtle text-primary' : 'text-ink-soft hover:bg-hover'
        }`
      }
    >
      <Icon size={18} strokeWidth={2} />
      <span className="flex-1 truncate">{t(item.labelKey)}</span>
    </NavLink>
  )
}

function SectionLabel({ children }) {
  return <p className="px-3 pt-4 pb-2 text-xs tracking-[0.01em] text-muted">{children}</p>
}

export default function Sidebar({ admin, onLogout }) {
  const { t } = useI18n()
  const { can } = useAuth()
  const mainItems = MAIN_ITEMS.filter((item) => can(item.permission))
  const systemItems = SYSTEM_ITEMS.filter((item) => can(item.permission))

  return (
    <aside className="sticky top-0 flex h-screen w-[260px] shrink-0 flex-col gap-1 border-r border-line bg-surface px-4 py-5">
      <div className="flex items-center gap-2 px-2 pt-1 pb-5">
        <Logo />
        <span className="whitespace-nowrap rounded-sm bg-subtle px-2 py-0.5 text-xs text-ink-soft">{t('app.badge')}</span>
      </div>

      <SectionLabel>{t('nav.main')}</SectionLabel>
      {mainItems.map((item) => (
        <NavItem key={item.to} item={item} />
      ))}

      {systemItems.length > 0 && <SectionLabel>{t('nav.system')}</SectionLabel>}
      {systemItems.map((item) => (
        <NavItem key={item.to} item={item} />
      ))}

      <div className="flex-1" />

      <div className="flex items-center gap-2.5 rounded-[10px] border border-line bg-canvas p-3">
        <Avatar src={admin.avatarUrl} size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink">{admin.fullName}</p>
          <p className="truncate text-xs text-muted">{admin.roleName}</p>
        </div>
        <button type="button" onClick={onLogout} className="text-ink-soft hover:text-ink" aria-label={t('nav.logout')}>
          <LogOut size={20} />
        </button>
      </div>
    </aside>
  )
}

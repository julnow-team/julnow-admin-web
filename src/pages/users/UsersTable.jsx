import BillingBadge from '../../components/BillingBadge'
import Card from '../../components/Card'
import FilterSelect from '../../components/FilterSelect'
import Pagination from '../../components/Pagination'
import RowActions from '../../components/RowActions'
import SearchField from '../../components/SearchField'
import SegmentedControl from '../../components/SegmentedControl'
import Table from '../../components/Table'
import TrustBadge from '../../components/TrustBadge'
import UserCell from '../../components/UserCell'
import { formatDate, formatNumber } from '../../lib/format'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { PlanCell, StatusBadge } from './UserCells'
import { BILLINGS, PLANS, ROLES, STATUSES, TRUSTS } from './useUserFilters'

export const PAGE_SIZE = 10

export default function UsersTable({ users, stats, filters, search, onSearch, onFilter, onPage, onReset, onView, onStatus }) {
  const { t } = useI18n()
  const { can } = useAuth()

  // The tab counts are for all users, they do not follow the other filters
  const totals = stats.data
  const counts = totals && {
    all: totals.totalUsers.value,
    OWNER: totals.owners.value,
    TENANT: totals.tenants.value,
    ADMIN: totals.totalUsers.value - totals.owners.value - totals.tenants.value,
  }
  const withCount = (key, label) => (counts ? `${label} ${formatNumber(counts[key])}` : label)

  const roleTabs = [
    { value: '', label: withCount('all', t('users.tab.all')) },
    ...ROLES.map((role) => ({ value: role, label: withCount(role, t(`users.tab.${role}`)) })),
  ]

  // Admins are not suspended from this screen, they only have View details.
  // Without USERS_MANAGE there is only View details too.
  function rowItems(user) {
    const items = [{ label: t('users.view'), onClick: () => onView(user) }]
    if (user.role === 'ADMIN' || !can('USERS_MANAGE')) return items
    if (user.status === 'SUSPENDED') return [...items, { label: t('users.reactivate'), onClick: () => onStatus(user, 'ACTIVE') }]
    return [...items, { label: t('users.suspend'), onClick: () => onStatus(user, 'SUSPENDED') }]
  }

  const columns = [
    { key: 'user', header: t('users.col.user'), render: (user) => <UserCell user={user} /> },
    { key: 'role', header: t('users.col.role'), width: 110, render: (user) => t(`users.role.${user.role}`) },
    { key: 'status', header: t('users.col.status'), width: 150, render: (user) => <StatusBadge status={user.status} /> },
    { key: 'plan', header: t('users.col.plan'), width: 200, render: (user) => <PlanCell plan={user.plan} /> },
    {
      key: 'billing',
      header: t('users.col.billing'),
      width: 130,
      render: (user) => <BillingBadge billing={user.billing} hasPlan={user.plan !== null} />,
    },
    { key: 'trust', header: t('users.col.trust'), width: 140, render: (user) => <TrustBadge trust={user.trust} /> },
    {
      key: 'joined',
      header: t('users.col.joined'),
      width: 130,
      render: (user) => <span className="whitespace-nowrap">{formatDate(user.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: t('users.col.actions'),
      hideHeader: true,
      align: 'right',
      width: 64,
      render: (user) => <RowActions label={t('users.rowActionsFor', { name: user.fullName })} items={rowItems(user)} />,
    },
  ]

  const data = users.data

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2 p-4">
        <SegmentedControl
          value={filters.role}
          onChange={(value) => onFilter('role', value)}
          options={roleTabs}
          label={t('users.roleTabs')}
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <SearchField
            value={search}
            onChange={onSearch}
            placeholder={t('users.search')}
            label={t('users.searchLabel')}
          />
          <FilterSelect
            name="status"
            value={filters.status}
            values={STATUSES}
            textKey="users.status"
            onChange={(value) => onFilter('status', value)}
          />
          <FilterSelect
            name="plan"
            value={filters.plan}
            values={PLANS}
            textKey="users.planName"
            onChange={(value) => onFilter('plan', value)}
          />
          <FilterSelect
            name="billing"
            value={filters.billing}
            values={BILLINGS}
            textKey="users.billing"
            onChange={(value) => onFilter('billing', value)}
          />
          <FilterSelect
            name="trust"
            value={filters.trust}
            values={TRUSTS}
            textKey="users.trust"
            onChange={(value) => onFilter('trust', value)}
          />
        </div>
      </div>

      <Table
        columns={columns}
        rows={data?.items ?? []}
        loading={users.loading}
        error={users.error && !data ? users.error : null}
        onRetry={users.reload}
        empty={{ title: t('users.emptyTitle'), onReset }}
      />

      {data && (
        <Pagination
          page={data.page}
          size={data.size}
          totalItems={data.totalItems}
          totalPages={data.totalPages}
          onPageChange={onPage}
          label={t('users.rows')}
        />
      )}
    </Card>
  )
}

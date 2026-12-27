import BillingBadge from '../../components/BillingBadge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import FilterSelect from '../../components/FilterSelect'
import Pagination from '../../components/Pagination'
import SearchField from '../../components/SearchField'
import SegmentedControl from '../../components/SegmentedControl'
import SubscriptionBadge from '../../components/SubscriptionBadge'
import Table from '../../components/Table'
import Tag from '../../components/Tag'
import UserCell from '../../components/UserCell'
import { cardText, planName, renewalText } from '../../lib/billing'
import { formatMoney, formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'
import { BILLINGS, HEALTHS, PLANS, STATUSES } from './useSubscriptionFilters'

export const PAGE_SIZE = 10

export default function SubscriptionsTable({ subscriptions, stats, filters, search, onSearch, onFilter, onPage, onReset }) {
  const { t } = useI18n()

  // The tab counts are for all subscriptions, they do not follow the other filters
  const totals = stats.data
  const counts = totals && { all: totals.all, HEALTHY: totals.healthy, NEEDS_ACTION: totals.needsAction }
  const withCount = (key, label) => (counts ? `${label} ${formatNumber(counts[key])}` : label)

  const healthTabs = [
    { value: '', label: withCount('all', t('users.tab.all')) },
    ...HEALTHS.map((health) => ({ value: health, label: withCount(health, t(`subscriptions.tab.${health}`)) })),
  ]

  const columns = [
    { key: 'owner', header: t('billing.col.owner'), render: (item) => <UserCell user={item.owner} /> },
    {
      key: 'plan',
      header: t('billing.col.plan'),
      width: 130,
      render: (item) => <Tag>{`${planName(t, item.planCode)} · ${formatMoney(item.price)}`}</Tag>,
    },
    { key: 'status', header: t('billing.col.status'), width: 170, render: (item) => <SubscriptionBadge subscription={item} /> },
    {
      key: 'billing',
      header: t('users.col.billing'),
      width: 130,
      render: (item) => <BillingBadge billing={item.billing} hasPlan />,
    },
    { key: 'renewal', header: t('subscriptions.col.renewal'), width: 180, render: (item) => renewalText(t, item) },
    { key: 'card', header: t('billing.col.method'), width: 150, render: (item) => cardText(t, item.defaultCard) },
    {
      key: 'actions',
      header: t('users.col.actions'),
      hideHeader: true,
      align: 'right',
      width: 90,
      render: (item) => (
        <Button variant="link" size="sm" to={`/subscriptions/${item.id}`}>
          {t('billing.view')}
        </Button>
      ),
    },
  ]

  const data = subscriptions.data

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2 p-4">
        <SegmentedControl
          value={filters.health}
          onChange={(value) => onFilter('health', value)}
          options={healthTabs}
          label={t('subscriptions.tabs')}
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <SearchField value={search} onChange={onSearch} placeholder={t('users.search')} label={t('subscriptions.searchLabel')} />
          <FilterSelect
            name="status"
            value={filters.status}
            values={STATUSES}
            textKey="users.planStatus"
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
        </div>
      </div>

      <Table
        columns={columns}
        rows={data?.items ?? []}
        loading={subscriptions.loading}
        error={subscriptions.error && !data ? subscriptions.error : null}
        onRetry={subscriptions.reload}
        empty={{ title: t('subscriptions.emptyTitle'), onReset }}
      />

      {data && (
        <Pagination
          page={data.page}
          size={data.size}
          totalItems={data.totalItems}
          totalPages={data.totalPages}
          onPageChange={onPage}
          label={t('subscriptions.rows')}
        />
      )}
    </Card>
  )
}

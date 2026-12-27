import Button from '../../components/Button'
import Card from '../../components/Card'
import FilterSelect from '../../components/FilterSelect'
import Empty from '../../components/Empty'
import InvoiceBadge from '../../components/InvoiceBadge'
import Pagination from '../../components/Pagination'
import SearchField from '../../components/SearchField'
import Table from '../../components/Table'
import Tag from '../../components/Tag'
import UserCell from '../../components/UserCell'
import { cardText, planName } from '../../lib/billing'
import { formatDateTime, formatMoney } from '../../lib/format'
import { useI18n } from '../../lib/i18n'
import { PLANS, STATUSES } from './usePaymentFilters'

export const PAGE_SIZE = 10

export default function PaymentsTable({ invoices, filters, search, onSearch, onFilter, onPage, onReset }) {
  const { t } = useI18n()

  const columns = [
    { key: 'owner', header: t('billing.col.owner'), render: (item) => <UserCell user={item.owner} /> },
    { key: 'invoice', header: t('billing.col.invoice'), width: 100, render: (item) => `#${item.id}` },
    { key: 'plan', header: t('billing.col.plan'), width: 100, render: (item) => <Tag>{planName(t, item.planCode)}</Tag> },
    { key: 'amount', header: t('billing.col.amount'), width: 100, render: (item) => formatMoney(item.amount) },
    {
      key: 'method',
      header: t('billing.col.method'),
      width: 140,
      render: (item) => (item.lastPayment ? cardText(t, item.lastPayment) : <Empty />),
    },
    { key: 'created', header: t('billing.col.created'), width: 150, render: (item) => formatDateTime(item.createdAt) },
    { key: 'status', header: t('billing.col.status'), width: 130, render: (item) => <InvoiceBadge status={item.status} /> },
    {
      key: 'lateDays',
      header: t('payments.col.lateDays'),
      width: 100,
      // Late days the billing job has charged, out of 3
      render: (item) => `${item.attemptCount} / 3`,
    },
    {
      key: 'actions',
      header: t('users.col.actions'),
      hideHeader: true,
      align: 'right',
      width: 90,
      render: (item) => (
        <Button variant="link" size="sm" to={`/subscriptions/payments/${item.id}`}>
          {t('billing.view')}
        </Button>
      ),
    },
  ]

  const data = invoices.data

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-end gap-2 p-4">
        <SearchField value={search} onChange={onSearch} placeholder={t('payments.search')} label={t('payments.searchLabel')} />
        <FilterSelect
          name="status"
          value={filters.status}
          values={STATUSES}
          textKey="billing.invoiceStatus"
          onChange={(value) => onFilter('status', value)}
        />
        <FilterSelect
          name="plan"
          value={filters.plan}
          values={PLANS}
          textKey="users.planName"
          onChange={(value) => onFilter('plan', value)}
        />
      </div>

      <Table
        columns={columns}
        rows={data?.items ?? []}
        loading={invoices.loading}
        error={invoices.error && !data ? invoices.error : null}
        onRetry={invoices.reload}
        empty={{ title: t('payments.emptyTitle'), onReset }}
      />

      {data && (
        <Pagination
          page={data.page}
          size={data.size}
          totalItems={data.totalItems}
          totalPages={data.totalPages}
          onPageChange={onPage}
          label={t('payments.rows')}
        />
      )}
    </Card>
  )
}

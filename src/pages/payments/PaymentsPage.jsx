import { useEffect } from 'react'
import { CircleAlert } from 'lucide-react'
import { getInvoices, getInvoiceStats } from '../../api/billing'
import Breadcrumb from '../../components/Breadcrumb'
import Notice from '../../components/Notice'
import PageHeader from '../../components/PageHeader'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'
import DateRange from './DateRange'
import KpiRow from './KpiRow'
import PaymentsTable, { PAGE_SIZE } from './PaymentsTable'
import { isWrongRange, usePaymentFilters } from './usePaymentFilters'

// With a wrong date range nothing is sent
const fetchStats = (dates) => (isWrongRange(dates) ? Promise.resolve(null) : getInvoiceStats(dates))
const fetchInvoices = (filters) => (isWrongRange(filters) ? Promise.resolve(null) : getInvoices(filters))

export default function PaymentsPage() {
  const { t } = useI18n()
  const { filters, search, setSearch, setFilter, setPage, reset } = usePaymentFilters()

  // The numbers follow only the dates, not the search or the other filters
  const stats = useApi(fetchStats, { from: filters.from, to: filters.to })
  const invoices = useApi(fetchInvoices, { ...filters, size: PAGE_SIZE })

  // A page number in the URL that is too big (an old link): go to the last page.
  // While loading, totalPages still belongs to the old filters
  const totalPages = invoices.data?.totalPages ?? 0
  useEffect(() => {
    if (!invoices.loading && totalPages > 0 && filters.page >= totalPages) setPage(totalPages - 1, true)
  }, [invoices.loading, totalPages, filters.page, setPage])

  return (
    <>
      <Breadcrumb items={[{ label: t('subscriptions.title'), to: '/subscriptions' }, { label: t('payments.title') }]} />
      <PageHeader
        title={t('payments.title')}
        subtitle={t('payments.subtitle')}
        actions={
          // Typing a date changes the URL a few times, so it does not add Back steps
          <DateRange from={filters.from} to={filters.to} onChange={(key, value) => setFilter(key, value, true)} />
        }
      />

      <div className="flex flex-col gap-6">
        {isWrongRange(filters) ? (
          <Notice tone="danger" icon={CircleAlert}>
            {t('payments.wrongRange')}
          </Notice>
        ) : (
          <>
            <KpiRow stats={stats} />
            <PaymentsTable
              invoices={invoices}
              filters={filters}
              search={search}
              onSearch={setSearch}
              onFilter={setFilter}
              onPage={setPage}
              onReset={reset}
            />
          </>
        )}
      </div>
    </>
  )
}

import { useEffect } from 'react'
import { Info, ReceiptText } from 'lucide-react'
import { getSubscriptions, getSubscriptionStats } from '../../api/billing'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import PageHeader from '../../components/PageHeader'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'
import KpiRow from './KpiRow'
import SubscriptionsTable, { PAGE_SIZE } from './SubscriptionsTable'
import { useSubscriptionFilters } from './useSubscriptionFilters'

export default function SubscriptionsPage() {
  const { t } = useI18n()
  const { filters, search, setSearch, setFilter, setPage, reset } = useSubscriptionFilters()

  const stats = useApi(getSubscriptionStats)
  const subscriptions = useApi(getSubscriptions, { ...filters, size: PAGE_SIZE })

  // A page number in the URL that is too big (an old link): go to the last page.
  // While loading, totalPages still belongs to the old filters
  const totalPages = subscriptions.data?.totalPages ?? 0
  useEffect(() => {
    if (!subscriptions.loading && totalPages > 0 && filters.page >= totalPages) setPage(totalPages - 1, true)
  }, [subscriptions.loading, totalPages, filters.page, setPage])

  return (
    <>
      <PageHeader
        title={t('subscriptions.title')}
        subtitle={t('subscriptions.subtitle')}
        actions={
          <Button variant="secondary" icon={ReceiptText} to="/subscriptions/payments">
            {t('payments.title')}
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        <KpiRow stats={stats} />
        <Notice icon={Info}>{t('subscriptions.lateRule')}</Notice>
        <SubscriptionsTable
          subscriptions={subscriptions}
          stats={stats}
          filters={filters}
          search={search}
          onSearch={setSearch}
          onFilter={setFilter}
          onPage={setPage}
          onReset={reset}
        />
      </div>
    </>
  )
}

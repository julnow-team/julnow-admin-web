import { useEffect } from 'react'
import { getListings, getListingStats } from '../../api/listings'
import PageHeader from '../../components/PageHeader'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'
import AlertRow from './AlertRow'
import KpiRow from './KpiRow'
import ListingsTable, { PAGE_SIZE } from './ListingsTable'
import { useListingFilters } from './useListingFilters'

export default function ListingsPage() {
  const { t } = useI18n()
  const { filters, search, setSearch, setFilter, setPage, reset } = useListingFilters()

  const stats = useApi(getListingStats)
  const listings = useApi(getListings, { ...filters, size: PAGE_SIZE })

  // A page number in the URL that is too big (an old link): go to the last page
  const totalPages = listings.data?.totalPages ?? 0
  useEffect(() => {
    if (totalPages > 0 && filters.page >= totalPages) setPage(totalPages - 1)
  }, [totalPages, filters.page, setPage])

  return (
    <>
      <PageHeader title={t('listings.title')} subtitle={t('listings.subtitle')} />

      <div className="flex flex-col gap-6">
        <KpiRow stats={stats} />
        <AlertRow stats={stats} />
        <ListingsTable
          listings={listings}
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

import Card from '../../components/Card'
import Button from '../../components/Button'
import Pagination from '../../components/Pagination'
import RowActions from '../../components/RowActions'
import SearchField from '../../components/SearchField'
import SegmentedControl from '../../components/SegmentedControl'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { formatDate, formatNumber } from '../../lib/format'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { actionName, actionsFor } from './listingActions'
import { CategoryTag, FlagBadges, ListingCell, OwnerCell, PriceCell, StatusBadge } from './ListingCells'
import { CATEGORIES, FLAGGED, SORTS, STATUSES } from './useListingFilters'

export const PAGE_SIZE = 10

export default function ListingsTable({ listings, stats, filters, search, onSearch, onFilter, onPage, onReset, onView, onAction }) {
  const { t } = useI18n()
  const { can } = useAuth()

  // The tab counts are for all listings, they do not follow the other filters
  const byStatus = stats.data?.byStatus
  const total = byStatus && Object.values(byStatus).reduce((sum, count) => sum + count, 0)
  const withCount = (count, label) => (byStatus ? `${label} ${formatNumber(count)}` : label)

  const statusTabs = [
    { value: '', label: withCount(total, t('listings.tab.all')) },
    ...STATUSES.map((status) => ({ value: status, label: withCount(byStatus?.[status], t(`listings.tab.${status}`)) })),
  ]
  const categoryTabs = [
    { value: '', label: t('listings.category.all') },
    ...CATEGORIES.map((category) => ({ value: category, label: t(`listings.category.${category}`) })),
  ]

  // View details first, then the actions that fit the status (only with LISTINGS_MODERATE)
  function rowItems(listing) {
    const actions = can('LISTINGS_MODERATE') ? actionsFor(listing.status) : []
    return [
      { label: t('listings.viewDetails'), onClick: () => onView(listing.id) },
      ...actions.map((action) => ({
        label: t(`listings.do.${actionName(listing.status, action)}`),
        onClick: () => onAction(listing, action),
      })),
    ]
  }

  const columns = [
    { key: 'listing', header: t('listings.col.listing'), render: (listing) => <ListingCell listing={listing} /> },
    { key: 'category', header: t('listings.col.category'), width: 120, render: (listing) => <CategoryTag listing={listing} /> },
    { key: 'owner', header: t('listings.col.owner'), width: 190, render: (listing) => <OwnerCell owner={listing.owner} /> },
    { key: 'checks', header: t('listings.col.checks'), width: 190, render: (listing) => <FlagBadges flags={listing.flags} /> },
    { key: 'status', header: t('listings.col.status'), width: 160, render: (listing) => <StatusBadge status={listing.status} /> },
    { key: 'price', header: t('listings.col.price'), width: 120, render: (listing) => <PriceCell listing={listing} /> },
    {
      key: 'updated',
      header: t('listings.col.updated'),
      width: 120,
      render: (listing) => <span className="whitespace-nowrap">{formatDate(listing.updatedAt)}</span>,
    },
    {
      key: 'actions',
      header: t('listings.col.actions'),
      hideHeader: true,
      align: 'right',
      width: 150,
      render: (listing) => (
        <div className="flex items-center justify-end gap-1">
          <Button variant="link" size="sm" onClick={() => onView(listing.id)}>
            {t(listing.status === 'PENDING_REVIEW' ? 'listings.review' : 'listings.view')}
          </Button>
          <RowActions label={t('listings.rowActionsFor', { code: listing.code })} items={rowItems(listing)} />
        </div>
      ),
    },
  ]

  const data = listings.data

  return (
    <Card>
      <div className="flex flex-col items-start gap-3 p-4">
        <SegmentedControl
          value={filters.status}
          onChange={(value) => onFilter('status', value)}
          options={statusTabs}
          label={t('listings.statusTabs')}
        />
        <div className="flex w-full flex-wrap items-center gap-2">
          <SegmentedControl
            value={filters.category}
            onChange={(value) => onFilter('category', value)}
            options={categoryTabs}
            label={t('listings.categoryTabs')}
          />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <SearchField
              value={search}
              onChange={onSearch}
              placeholder={t('listings.search')}
              label={t('listings.searchLabel')}
            />
            <Select
              value={filters.flagged}
              onChange={(value) => onFilter('flagged', value)}
              label={t('listings.filter.flagged')}
              prefix={t('listings.filter.flagged')}
              options={[
                { value: '', label: t('listings.filter.all') },
                ...FLAGGED.map((value) => ({ value, label: t(`listings.flagged.${value}`) })),
              ]}
            />
            <Select
              value={filters.sort || SORTS[0]}
              onChange={(value) => onFilter('sort', value === SORTS[0] ? '' : value)}
              label={t('listings.filter.sort')}
              prefix={t('listings.filter.sort')}
              options={SORTS.map((value) => ({ value, label: t(`listings.sort.${value}`) }))}
            />
          </div>
        </div>
      </div>

      <Table
        columns={columns}
        rows={data?.items ?? []}
        loading={listings.loading}
        error={listings.error && !data ? listings.error : null}
        onRetry={listings.reload}
        empty={{ title: t('listings.emptyTitle'), onReset }}
      />

      {data && (
        <Pagination
          page={data.page}
          size={data.size}
          totalItems={data.totalItems}
          totalPages={data.totalPages}
          onPageChange={onPage}
          label={t('listings.rows')}
        />
      )}
    </Card>
  )
}

import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getListing, getListings, getListingStats, moderateListing } from '../../api/listings'
import PageHeader from '../../components/PageHeader'
import { useI18n } from '../../lib/i18n'
import { useToast } from '../../lib/toast'
import { useApi } from '../../lib/useApi'
import AlertRow from './AlertRow'
import KpiRow from './KpiRow'
import ListingDrawer from './ListingDrawer'
import ListingsTable, { PAGE_SIZE } from './ListingsTable'
import { actionName } from './listingActions'
import { isStale, listingErrorText } from './listingText'
import ModerateDialog from './ModerateDialog'
import { useListingFilters } from './useListingFilters'

// The drawer loads one listing by the id in the URL. No id, no call.
const fetchDetail = ({ id }) => (id ? getListing(id) : Promise.resolve(null))

export default function ListingsPage() {
  const { t } = useI18n()
  const showToast = useToast()
  const { filters, search, setSearch, setFilter, setPage, reset } = useListingFilters()
  const [params, setParams] = useSearchParams()

  const stats = useApi(getListingStats)
  const listings = useApi(getListings, { ...filters, size: PAGE_SIZE })

  // The listing in the drawer is in the URL (?id=48213), so a link and the Back button work
  const openId = parseInt(params.get('id'), 10) || null
  const detail = useApi(fetchDetail, { id: openId })

  // The action waiting for a reason or a yes: { listing, action }
  const [change, setChange] = useState(null)
  const working = useRef(false)

  function setOpenId(id, replace = false) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (id) next.set('id', String(id))
        else next.delete('id')
        return next
      },
      { replace },
    )
  }

  function reloadAll() {
    listings.reload()
    stats.reload()
    if (openId) detail.reload()
  }

  // A decision was saved: say it, close the drawer, and load the list and the numbers again
  function handleDone(listing, action) {
    setChange(null)
    if (openId) setOpenId(null, true)
    showToast(t(`listings.toast.${actionName(listing.status, action)}`, { code: listing.code }))
    listings.reload()
    stats.reload()
  }

  // Approve and reactivate with nothing to say go straight to the server. The rest asks first.
  async function handleAction(listing, action) {
    if (action !== 'APPROVE' || listing.flags.length > 0) {
      setChange({ listing, action })
      return
    }
    if (working.current) return

    working.current = true
    try {
      await moderateListing(listing.id, { action })
      handleDone(listing, action)
    } catch (problem) {
      showToast(listingErrorText(problem, t), 'danger')
      if (isStale(problem)) reloadAll()
    } finally {
      working.current = false
    }
  }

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
          onView={setOpenId}
          onAction={handleAction}
        />
      </div>

      <ListingDrawer id={openId} detail={detail} onClose={() => setOpenId(null)} onOpen={setOpenId} onAction={handleAction} />
      <ModerateDialog change={change} onClose={() => setChange(null)} onDone={handleDone} onStale={reloadAll} />
    </>
  )
}

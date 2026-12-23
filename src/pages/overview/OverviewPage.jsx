import { getListingStats } from '../../api/listings'
import { getAuthStats, getBookingStats } from '../../api/overview'
import PageHeader from '../../components/PageHeader'
import { useAuth } from '../../lib/auth'
import { useI18n } from '../../lib/i18n'
import { useApi } from '../../lib/useApi'
import AlertRow from './AlertRow'
import KpiRow from './KpiRow'
import OwnerJourney from './OwnerJourney'
import RiskExceptions from './RiskExceptions'
import Submissions from './Submissions'
import SubscriptionHealth from './SubscriptionHealth'

// Without the permission there is no call
const fetchListingStats = ({ allowed }) => (allowed ? getListingStats() : Promise.resolve(null))

export default function OverviewPage() {
  const { t } = useI18n()
  const { admin, can } = useAuth()
  const showListings = can('LISTINGS_VIEW')

  // Each service has its own call, so one failing service only breaks its own sections
  const auth = useApi(getAuthStats)
  const listings = useApi(fetchListingStats, { allowed: showListings })
  const bookings = useApi(getBookingStats)

  return (
    <>
      <PageHeader title={t('nav.overview')} subtitle={t('overview.welcome', { name: admin.fullName })} />

      <div className="flex flex-col gap-6">
        <KpiRow auth={auth} listings={listings} showListings={showListings} />
        {showListings && <AlertRow listings={listings} />}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <SubscriptionHealth auth={auth} />
          {showListings && <Submissions listings={listings} />}
          <OwnerJourney auth={auth} listings={listings} bookings={bookings} showListings={showListings} />
          {showListings && <RiskExceptions listings={listings} />}
        </div>
      </div>
    </>
  )
}

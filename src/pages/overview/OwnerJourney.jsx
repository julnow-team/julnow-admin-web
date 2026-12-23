import Card from '../../components/Card'
import CardHeader from '../../components/CardHeader'
import CardStatus from '../../components/CardStatus'
import { useI18n } from '../../lib/i18n'
import { formatNumber } from '../../lib/format'

export default function OwnerJourney({ auth, listings, bookings, showListings }) {
  const { t } = useI18n()
  const sources = showListings ? [auth, listings, bookings] : [auth, bookings]

  if (sources.some((source) => !source.data)) {
    return <CardStatus title={t('overview.ownerJourney')} sources={sources} />
  }

  // Counts only: the steps are not the same group of people, so there is no percent
  const steps = [
    { key: 'signups', count: auth.data.ownerJourney.signups, dot: 'bg-series-1' },
    { key: 'trial', count: auth.data.ownerJourney.startedTrial, dot: 'bg-series-1' },
    showListings && { key: 'firstListing', count: listings.data.publishedFirstListing, dot: 'bg-series-2' },
    { key: 'firstBooking', count: bookings.data.ownersWithFirstBooking, dot: 'bg-series-3' },
  ].filter(Boolean)

  return (
    <Card className="flex flex-col gap-4 p-5">
      <CardHeader title={t('overview.ownerJourney')} subtitle={t('overview.last30Days')} />

      {steps.map((step) => (
        <div key={step.key} className="flex items-center gap-2">
          <span className={`size-2 shrink-0 rounded-full ${step.dot}`} />
          <span className="flex-1 text-sm text-ink">{t(`overview.step.${step.key}`)}</span>
          <span className="text-sm text-ink">{formatNumber(step.count)}</span>
        </div>
      ))}
    </Card>
  )
}

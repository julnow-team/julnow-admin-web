import { CreditCard, House, Users } from 'lucide-react'
import CardStatus from '../../components/CardStatus'
import KpiCard from '../../components/KpiCard'
import { useI18n } from '../../lib/i18n'
import { formatNumber } from '../../lib/format'

export default function KpiRow({ auth, listings, showListings }) {
  const { t } = useI18n()
  const authStats = auth.data
  const listingStats = listings.data

  // Without a change there is nothing to compare, so the text goes too
  const vsLastMonth = (change) => (change === null ? null : t('overview.vsLastMonth'))

  return (
    <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${showListings ? 'xl:grid-cols-3' : ''}`}>
      {authStats ? (
        <KpiCard
          label={t('overview.paidSubscriptions')}
          value={formatNumber(authStats.paidSubscriptions.value)}
          icon={CreditCard}
          change={authStats.paidSubscriptions.change}
          note={t('overview.onTrial', { count: formatNumber(authStats.paidSubscriptions.onTrial) })}
        />
      ) : (
        <CardStatus title={t('overview.paidSubscriptions')} sources={[auth]} className="min-h-35" />
      )}

      {showListings &&
        (listingStats ? (
          <KpiCard
            label={t('overview.activeListings')}
            value={formatNumber(listingStats.activeListings.value)}
            icon={House}
            change={listingStats.activeListings.change}
            note={vsLastMonth(listingStats.activeListings.change)}
          />
        ) : (
          <CardStatus title={t('overview.activeListings')} sources={[listings]} className="min-h-35" />
        ))}

      {authStats ? (
        <KpiCard
          label={t('overview.totalUsers')}
          value={formatNumber(authStats.totalUsers.value)}
          icon={Users}
          change={authStats.totalUsers.change}
          note={vsLastMonth(authStats.totalUsers.change)}
        />
      ) : (
        <CardStatus title={t('overview.totalUsers')} sources={[auth]} className="min-h-35" />
      )}
    </div>
  )
}

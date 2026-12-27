import { CalendarClock, CircleAlert, CreditCard, DollarSign } from 'lucide-react'
import CardStatus from '../../components/CardStatus'
import KpiCard from '../../components/KpiCard'
import { formatMoney, formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

export default function KpiRow({ stats }) {
  const { t } = useI18n()
  const data = stats.data

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {['collected', 'active', 'late', 'renewals'].map((name) => (
          <CardStatus key={name} title={t(`subscriptions.kpi.${name}`)} sources={[stats]} className="min-h-35" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label={t('subscriptions.kpi.collected')}
        value={formatMoney(data.collectedLast30Days)}
        icon={DollarSign}
        note={t('subscriptions.kpi.last30Days')}
      />
      <KpiCard
        label={t('subscriptions.kpi.active')}
        value={formatNumber(data.active)}
        icon={CreditCard}
        note={t('users.kpi.onTrial', { count: formatNumber(data.onTrial) })}
      />
      <KpiCard
        label={t('subscriptions.kpi.late')}
        value={formatNumber(data.late.count)}
        icon={CircleAlert}
        note={t('subscriptions.kpi.atRisk', { amount: formatMoney(data.late.amountAtRisk) })}
      />
      <KpiCard
        label={t('subscriptions.kpi.renewals')}
        value={formatNumber(data.renewalsNext7Days)}
        icon={CalendarClock}
        note={t('subscriptions.kpi.next7Days')}
      />
    </div>
  )
}

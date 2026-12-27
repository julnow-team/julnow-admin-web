import { CircleCheck, CircleX, Clock, DollarSign } from 'lucide-react'
import CardStatus from '../../components/CardStatus'
import KpiCard from '../../components/KpiCard'
import { formatMoney, formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

export default function KpiRow({ stats }) {
  const { t } = useI18n()
  // While new dates load, the old numbers are not shown as the new ones
  const data = stats.loading ? null : stats.data

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {['collected', 'paid', 'pending', 'failed'].map((name) => (
          <CardStatus key={name} title={t(`payments.kpi.${name}`)} sources={[stats]} className="min-h-35" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <KpiCard label={t('payments.kpi.collected')} value={formatMoney(data.collected)} icon={DollarSign} />
      <KpiCard label={t('payments.kpi.paid')} value={formatNumber(data.paidCount)} icon={CircleCheck} />
      <KpiCard label={t('payments.kpi.pending')} value={formatNumber(data.pendingCount)} icon={Clock} />
      <KpiCard label={t('payments.kpi.failed')} value={formatNumber(data.failedCount)} icon={CircleX} />
    </div>
  )
}

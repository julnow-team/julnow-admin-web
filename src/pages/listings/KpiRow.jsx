import { CircleCheck, CirclePause, FilePen, Flag } from 'lucide-react'
import CardStatus from '../../components/CardStatus'
import KpiCard from '../../components/KpiCard'
import { formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

const NAMES = ['active', 'needsReview', 'paused', 'changes']

export default function KpiRow({ stats }) {
  const { t } = useI18n()
  const data = stats.data

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {NAMES.map((name) => (
          <CardStatus key={name} title={t(`listings.kpi.${name}`)} sources={[stats]} className="min-h-35" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label={t('listings.kpi.active')}
        value={formatNumber(data.activeListings.value)}
        icon={CircleCheck}
        change={data.activeListings.change}
        note={data.activeListings.change != null && t('listings.kpi.vsLastMonth')}
      />
      <KpiCard
        label={t('listings.kpi.needsReview')}
        value={formatNumber(data.byStatus.PENDING_REVIEW)}
        icon={Flag}
        note={t('listings.kpi.withFlags', { count: formatNumber(data.flaggedPending) })}
      />
      <KpiCard
        label={t('listings.kpi.paused')}
        value={formatNumber(data.pausedListings)}
        icon={CirclePause}
        note={t('listings.kpi.pausedNote')}
      />
      <KpiCard
        label={t('listings.kpi.changes')}
        value={formatNumber(data.byStatus.CHANGES_REQUESTED)}
        icon={FilePen}
        note={t('listings.kpi.changesNote')}
      />
    </div>
  )
}

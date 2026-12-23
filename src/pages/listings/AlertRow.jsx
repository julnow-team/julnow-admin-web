import { Flag, UserRoundPen } from 'lucide-react'
import AlertCard from '../../components/AlertCard'
import CardStatus from '../../components/CardStatus'
import { formatNumber } from '../../lib/format'
import { useI18n } from '../../lib/i18n'

export default function AlertRow({ stats }) {
  const { t } = useI18n()
  const data = stats.data

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <CardStatus title={t('listings.alert.flagged')} sources={[stats]} className="min-h-30" />
        <CardStatus title={t('listings.alert.waiting')} sources={[stats]} className="min-h-30" />
      </div>
    )
  }

  const flagged = data.flaggedPending
  const waiting = data.byStatus.CHANGES_REQUESTED

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <AlertCard
        tone="warning"
        icon={Flag}
        label={t('listings.alert.flagged')}
        title={t(flagged === 1 ? 'listings.alert.flaggedTitle_ONE' : 'listings.alert.flaggedTitle', { count: formatNumber(flagged) })}
        note={t('listings.alert.flaggedNote')}
        to="/listings?status=PENDING_REVIEW&flagged=true"
      />
      <AlertCard
        tone="info"
        icon={UserRoundPen}
        label={t('listings.alert.waiting')}
        title={t(waiting === 1 ? 'listings.alert.waitingTitle_ONE' : 'listings.alert.waitingTitle', { count: formatNumber(waiting) })}
        note={t('listings.alert.waitingNote')}
        to="/listings?status=CHANGES_REQUESTED"
      />
    </div>
  )
}
